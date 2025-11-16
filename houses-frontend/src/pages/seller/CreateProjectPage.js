import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProject } from '../../services/apiService';
import ToastNotification from '../../components/ToastNotification';

const CreateProjectPage = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        address: '',
        latitude: '',
        longitude: '',
        price: '',
        houseArea: '',
        plotArea: '',
        roomCount: '',
        floorCount: '1',
        status: 'UNDER_CONSTRUCTION',
    });
    const [images, setImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + images.length > 10) {
            setError('Можно загрузить не более 10 изображений.');
            return;
        }
        setImages([...images, ...files]);

        const newPreviews = files.map(file => URL.createObjectURL(file));
        setImagePreviews([...imagePreviews, ...newPreviews]);
        e.target.value = null;
    };
    
    const removeImage = (index) => {
        const newImages = [...images];
        const newPreviews = [...imagePreviews];
        URL.revokeObjectURL(imagePreviews[index]); 
        newImages.splice(index, 1);
        newPreviews.splice(index, 1);
        setImages(newImages);
        setImagePreviews(newPreviews);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (images.length === 0) {
            setToast({ show: true, message: 'Необходимо загрузить хотя бы одно изображение.', type: 'error' });
            return;
        }
        
        setIsLoading(true);

        const projectData = new FormData();
        const projectJson = JSON.stringify(formData);
        projectData.append('project', new Blob([projectJson], { type: 'application/json' }));
        images.forEach(image => {
            projectData.append('images', image);
        });

        try {
            await createProject(projectData);
            setToast({ show: true, message: 'Объект успешно создан!', type: 'success' });
            setTimeout(() => {
                navigate('/seller/projects');
            }, 2000);
        } catch (err) {
            setToast({ show: true, message: err.response?.data?.message || 'Произошла неизвестная ошибка.', type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ show: false, message: '', type: '' })} />
            
            <div className="profile-header">
                <h1>Добавить новый объект</h1>
            </div>

            <form onSubmit={handleSubmit} className="profile-form project-creation-form">
                {error && <p className="message error">{error}</p>}

                <div className="form-section">
                    <h3>Основная информация</h3>
                    <div className="input-group">
                        <label className="input-label">Название *</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} className="input-field" required />
                    </div>
                    <div className="input-group">
                        <label className="input-label">Описание *</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} className="input-field" rows="5" required></textarea>
                    </div>
                    <div className="input-group">
                        <label className="input-label">Адрес *</label>
                        <input type="text" name="address" value={formData.address} onChange={handleChange} className="input-field" required />
                    </div>
                    <div className="input-group-row">
                        <div className="input-group">
                            <label className="input-label">Широта (Latitude)</label>
                            <input type="number" step="any" name="latitude" value={formData.latitude} onChange={handleChange} className="input-field" placeholder="e.g., 53.9045" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Долгота (Longitude)</label>
                            <input type="number" step="any" name="longitude" value={formData.longitude} onChange={handleChange} className="input-field" placeholder="e.g., 27.5615"/>
                        </div>
                    </div>
                </div>

                <div className="form-section">
                    <h3>Параметры и цена</h3>
                    <div className="input-group-row">
                        <div className="input-group">
                            <label className="input-label">Цена (BYN) *</label>
                            <input type="number" name="price" value={formData.price} onChange={handleChange} className="input-field" required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Площадь дома (м²) *</label>
                            <input type="number" step="any" name="houseArea" value={formData.houseArea} onChange={handleChange} className="input-field" required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Площадь участка (сот)</label>
                            <input type="number" step="any" name="plotArea" value={formData.plotArea} onChange={handleChange} className="input-field" />
                        </div>
                    </div>
                    <div className="input-group-row">
                         <div className="input-group">
                            <label className="input-label">Кол-во комнат *</label>
                            <input type="number" name="roomCount" value={formData.roomCount} onChange={handleChange} className="input-field" required />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Кол-во этажей</label>
                            <input type="number" name="floorCount" value={formData.floorCount} onChange={handleChange} className="input-field" />
                        </div>
                    </div>
                </div>
                
                <div className="form-section">
                    <h3>Фотографии</h3>
                    <div className="project-image-uploader">
                        <div className="project-image-previews">
                            {imagePreviews.map((preview, index) => (
                                <div key={index} className="project-image-preview-item">
                                    <img src={preview} alt={`preview ${index}`} />
                                    <button type="button" onClick={() => removeImage(index)} className="project-remove-image-btn">&times;</button>
                                </div>
                            ))}
                        </div>
                        <label className="project-upload-btn">
                            + Добавить фото
                            <input type="file" multiple accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                        </label>
                    </div>
                </div>

                <div className="form-section">
                    <h3>Статус</h3>
                    <div className="input-group">
                        <select name="status" value={formData.status} onChange={handleChange} className="input-field">
                            <option value="UNDER_CONSTRUCTION">В процессе строительства</option>
                            <option value="FOR_SALE">В продаже</option>
                        </select>
                    </div>
                </div>
                
                <div className="form-actions">
                    <button type="submit" className="cta-button primary" disabled={isLoading}>
                        {isLoading ? 'Сохранение...' : 'Сохранить объект'}
                    </button>
                    <button type="button" className="cta-button secondary" onClick={() => navigate('/seller/projects')}>Отмена</button>
                </div>
            </form>
        </div>
    );
};

export default CreateProjectPage;