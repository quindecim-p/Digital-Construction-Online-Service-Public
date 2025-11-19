import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createReport } from '../services/apiService';
import ToastNotification from '../components/ToastNotification';

const ReportProblemPage = () => {
    const navigate = useNavigate();
    const [content, setContent] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        try {
            await createReport({ content });
            setToast({ show: true, message: 'Спасибо! Ваше сообщение отправлено.', type: 'success' });
            setTimeout(() => {
                navigate('/');
            }, 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Не удалось отправить сообщение.');
            setIsLoading(false);
        }
    };

    return (
        <div className="container page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ show: false, message: '', type: '' })} />
            <div className="profile-header">
                <h1>Сообщить о проблеме</h1>
            </div>

            <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-section">
                    <p className="settings-description">
                        Опишите проблему, с которой вы столкнулись на сайте. Мы постараемся исправить ее как можно скорее.
                    </p>
                    <div className="input-group">
                        <label className="input-label">Ваше сообщение</label>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            className="input-field"
                            rows="8"
                            placeholder="Например: Не работает кнопка входа на странице..."
                            required
                            minLength="10"
                        />
                    </div>
                    {error && <p className="message error">{error}</p>}
                </div>
                <div className="form-actions">
                    <button type="button" className="cta-button secondary" onClick={() => navigate(-1)}>Отмена</button>
                    <button type="submit" className="cta-button primary" disabled={isLoading}>
                        {isLoading ? 'Отправка...' : 'Отправить'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ReportProblemPage;