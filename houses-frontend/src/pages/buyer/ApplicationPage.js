import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createApplication } from '../../services/apiService';
import ToastNotification from '../../components/ToastNotification';

const ApplicationPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [comment, setComment] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await createApplication(id, { buyerComment: comment });
            setToast({ show: true, message: 'Ваша заявка успешно отправлена!', type: 'success' });
            setTimeout(() => {
                navigate('/projects');
            }, 2000);
        } catch (err) {
            setToast({ show: true, message: err.response?.data?.message || 'Не удалось отправить заявку.', type: 'error' });
            setIsLoading(false);
        }
    };

    return (
        <div className="container page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ show: false, message: '', type: '' })} />
            
            <div className="profile-header">
                <h1>Подача заявки на покупку объекта</h1>
            </div>

            <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-section">
                    <h3>Дополнительная информация</h3>
                    <p className="settings-description">
                        Вы можете оставить комментарий для продавца. Например, указать предпочтительное время для связи или детали о финансировании сделки.
                    </p>
                    <div className="input-group">
                        <label className="input-label">Ваш комментарий (необязательно)</label>
                        <textarea
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            className="input-field"
                            rows="6"
                            placeholder="Здравствуйте, я заинтересован в покупке..."
                        ></textarea>
                    </div>
                </div>
                <div className="form-actions">
                    <button type="submit" className="cta-button primary" disabled={isLoading}>
                        {isLoading ? 'Отправка...' : 'Отправить заявку'}
                    </button>
                    <button type="button" className="cta-button secondary" onClick={() => navigate(`/projects/${id}`)}>Отмена</button>
                </div>
            </form>
        </div>
    );
};

export default ApplicationPage;