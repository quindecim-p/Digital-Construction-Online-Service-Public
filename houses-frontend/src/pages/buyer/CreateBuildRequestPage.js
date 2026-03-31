import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBuildRequest } from '../../services/apiService';
import ToastNotification from '../../components/ToastNotification';

const CreateBuildRequestPage = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        address: '',
        budget: '',
        houseArea: '',
        plotArea: '',
        roomCount: '',
        floorCount: '1',
        buyerComment: ''
    });

    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const removeImage = () => {
        setImage(null);
        if (imagePreview) {
            URL.revokeObjectURL(imagePreview);
            setImagePreview(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const formDataToSend = new FormData();
            
            Object.keys(formData).forEach(key => {
                if (formData[key] !== '') {
                    formDataToSend.append(key, formData[key]);
                }
            });

            if (image) {
                formDataToSend.append('image', image);
            }

            await createBuildRequest(formDataToSend);
            setToast({ show: true, message: 'Заявка успешно создана! Подрядчики скоро ее увидят.', type: 'success' });
            
            setTimeout(() => {
                navigate('/my-applications'); 
            }, 2000);
        } catch (err) {
            setToast({ show: true, message: err.response?.data?.message || 'Ошибка при создании заявки.', type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ show: false, message: '', type: '' })} />
            
            <div className="profile-header">
                <h1>Заказать постройку дома</h1>
            </div>

            <form onSubmit={handleSubmit} className="profile-form project-creation-form">
                <div className="form-section">
                    <h3>Общая информация</h3>
                    <p className="settings-description">Опишите, какой дом вы хотите построить, чтобы наши подрядчики могли предложить лучшие варианты.</p>
                    
                    <div className="input-group">
                        <label className="input-label">Краткое название (например: Деревянный дом у леса) *</label>
                        <input type="text" name="title" value={formData.title} onChange={handleChange} className="input-field" required placeholder="Какой дом вы хотите?" />
                    </div>
                    
                    <div className="input-group">
                        <label className="input-label">Желаемый регион / локация *</label>
                        <input type="text" name="address" value={formData.address} onChange={handleChange} className="input-field" required placeholder="Например: Минский район, возле озера" />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Подробное описание (пожелания к материалам, стилю)</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} className="input-field" rows="4" placeholder="Хочу дом из бруса, большие панорамные окна..."></textarea>
                    </div>
                </div>

                <div className="form-section">
                    <h3>Параметры и Бюджет</h3>
                    <div className="input-group-row">
                        <div className="input-group">
                            <label className="input-label">Ваш бюджет (BYN) *</label>
                            <input type="number" name="budget" value={formData.budget} onChange={handleChange} className="input-field" required min="1" placeholder="Например: 300000" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Желаемая площадь дома (м²) *</label>
                            <input type="number" step="any" name="houseArea" value={formData.houseArea} onChange={handleChange} className="input-field" required min="1" placeholder="Например: 120" />
                        </div>
                    </div>
                    
                    <div className="input-group-row">
                        <div className="input-group">
                            <label className="input-label">Желаемая площадь участка (сот)</label>
                            <input type="number" step="any" name="plotArea" value={formData.plotArea} onChange={handleChange} className="input-field" placeholder="Оставьте пустым, если неважно" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Кол-во комнат *</label>
                            <input type="number" name="roomCount" value={formData.roomCount} onChange={handleChange} className="input-field" required min="1" />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Этажность</label>
                            <input type="number" name="floorCount" value={formData.floorCount} onChange={handleChange} className="input-field" min="1" />
                        </div>
                    </div>
                </div>

                <div className="form-section">
                    <h3>Референс (Пример дома)</h3>
                    <p className="settings-description">Прикрепите фотографию дома, который вам нравится визуально. Это поможет подрядчикам быстрее понять ваши вкусы.</p>
                    
                    <div className="project-image-uploader">
                        {imagePreview ? (
                            <div className="project-image-preview-item" style={{ width: '200px', height: '150px' }}>
                                <img src={imagePreview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                                <button type="button" onClick={removeImage} className="project-remove-image-btn">&times;</button>
                            </div>
                        ) : (
                            <label className="project-upload-btn">
                                + Загрузить фото
                                <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
                            </label>
                        )}
                    </div>
                </div>

                <div className="form-section">
                    <h3>Дополнительно</h3>
                    <div className="input-group">
                        <label className="input-label">Комментарий для подрядчика (например, предпочтительное время связи)</label>
                        <textarea name="buyerComment" value={formData.buyerComment} onChange={handleChange} className="input-field" rows="2" placeholder="Звонить желательно после 18:00..."></textarea>
                    </div>
                </div>
                
                <div className="form-actions" style={{ marginTop: '2rem' }}>
                    <button type="submit" className="cta-button primary" disabled={isLoading}>
                        {isLoading ? 'Отправка...' : 'Отправить заявку в базу'}
                    </button>
                    <button type="button" className="cta-button secondary" onClick={() => navigate('/my-applications')}>Отмена</button>
                </div>
            </form>
        </div>
    );
};

export default CreateBuildRequestPage;