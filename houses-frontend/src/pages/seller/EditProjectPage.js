import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getProjectDetails, updateProject } from '../../services/apiService';

const EditProjectPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState(null);
    const [existingImages, setExistingImages] = useState([]);
    const [imagesToDelete, setImagesToDelete] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [newImagePreviews, setNewImagePreviews] = useState([]);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProject = async () => {
            try {
                const response = await getProjectDetails(id);
                const { images, comments, isOwner, viewCount, createdAt, ...projectData } = response.data;
                
                setFormData(projectData);
                setExistingImages(images || []);
            } catch (err) {
                setError('Не удалось загрузить данные проекта.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchProject();
    }, [id]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleNewImageChange = (e) => {
        const files = Array.from(e.target.files);
        setNewImages([...newImages, ...files]);
        const previews = files.map(file => URL.createObjectURL(file));
        setNewImagePreviews([...newImagePreviews, ...previews]);
    };
    
    const removeNewImage = (index) => {
        URL.revokeObjectURL(newImagePreviews[index]);
        setNewImages(newImages.filter((_, i) => i !== index));
        setNewImagePreviews(newImagePreviews.filter((_, i) => i !== index));
    };

    const toggleImageForDeletion = (imageId) => {
        setImagesToDelete(prev => 
            prev.includes(imageId) 
                ? prev.filter(id => id !== imageId) 
                : [...prev, imageId]
        );
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        const projectData = new FormData();
        const projectJson = JSON.stringify({ ...formData, imagesToDelete });
        projectData.append('project', new Blob([projectJson], { type: 'application/json' }));
        newImages.forEach(image => projectData.append('newImages', image));

        try {
            await updateProject(id, projectData);
            navigate(`/seller/projects/${id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Ошибка при обновлении проекта.');
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) return <div className="loading-spinner"></div>;
    if (error) return <div className="container-wide page-container"><p className="message error">{error}</p></div>;
    if (!formData) return null;

    return (
        <div className="container-wide page-container">
            <div className="profile-header"><h1>Редактирование объекта</h1></div>
            <form onSubmit={handleSubmit} className="profile-form project-creation-form">
                {error && <p className="message error">{error}</p>}
                
                <div className="form-section">
                    <h3>Основная информация</h3>
                    <div className="input-group"><label className="input-label">Название *</label><input type="text" name="title" value={formData.title} onChange={handleChange} className="input-field" required /></div>
                    <div className="input-group"><label className="input-label">Описание *</label><textarea name="description" value={formData.description} onChange={handleChange} className="input-field" rows="5" required></textarea></div>
                    <div className="input-group"><label className="input-label">Адрес *</label><input type="text" name="address" value={formData.address} onChange={handleChange} className="input-field" required /></div>
                    <div className="input-group-row"><div className="input-group"><label className="input-label">Широта</label><input type="number" step="any" name="latitude" value={formData.latitude} onChange={handleChange} className="input-field" /></div><div className="input-group"><label className="input-label">Долгота</label><input type="number" step="any" name="longitude" value={formData.longitude} onChange={handleChange} className="input-field"/></div></div>
                </div>

                <div className="form-section">
                    <h3>Параметры и цена</h3>
                    <div className="input-group-row"><div className="input-group"><label className="input-label">Цена (BYN) *</label><input type="number" name="price" value={formData.price} onChange={handleChange} className="input-field" required /></div><div className="input-group"><label className="input-label">Площадь дома (м²) *</label><input type="number" step="any" name="houseArea" value={formData.houseArea} onChange={handleChange} className="input-field" required /></div><div className="input-group"><label className="input-label">Площадь участка (сот)</label><input type="number" step="any" name="plotArea" value={formData.plotArea || ''} onChange={handleChange} className="input-field" /></div></div>
                    <div className="input-group-row"><div className="input-group"><label className="input-label">Кол-во комнат *</label><input type="number" name="roomCount" value={formData.roomCount} onChange={handleChange} className="input-field" required /></div><div className="input-group"><label className="input-label">Кол-во этажей</label><input type="number" name="floorCount" value={formData.floorCount || ''} onChange={handleChange} className="input-field" /></div></div>
                </div>

                <div className="form-section">
                    <h3>Фотографии</h3>
                    <p className="input-label">Существующие фото (нажмите для удаления)</p>
                    <div className="project-image-previews existing-images">
                        {existingImages.map((image) => (
                            <div key={image.id} className={`project-image-preview-item ${imagesToDelete.includes(image.id) ? 'marked-for-deletion' : ''}`} onClick={() => toggleImageForDeletion(image.id)}>
                                <img src={`http://localhost:8080${image.url}`} alt="фото" />
                                <div className="delete-overlay">Удалить</div>
                            </div>
                        ))}
                    </div>

                    <p className="input-label" style={{marginTop: '1.5rem'}}>Добавить новые фото</p>
                    <div className="project-image-previews">
                        {newImagePreviews.map((preview, index) => (
                            <div key={index} className="project-image-preview-item">
                                <img src={preview} alt="preview" />
                                <button type="button" onClick={() => removeNewImage(index)} className="project-remove-image-btn">&times;</button>
                            </div>
                        ))}
                    </div>
                    <label className="project-upload-btn">
                        + Добавить фото
                        <input type="file" multiple accept="image/*" onChange={handleNewImageChange} style={{ display: 'none' }} />
                    </label>
                </div>
                
                <div className="form-section">
                    <h3>Статус</h3>
                    <div className="input-group">
                        <select name="status" value={formData.status} onChange={handleChange} className="input-field">
                            <option value="UNDER_CONSTRUCTION">В процессе строительства</option>
                            <option value="FOR_SALE">В продаже</option>
                            <option value="SOLD">Продан</option>
                        </select>
                    </div>
                </div>

                 <div className="form-actions">
                    <button type="submit" className="cta-button primary" disabled={isLoading}>
                        {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
                    </button>
                    <button type="button" className="cta-button secondary" onClick={() => navigate(`/seller/projects/${id}`)}>Отмена</button>
                </div>
            </form>
        </div>
    );
};

export default EditProjectPage;