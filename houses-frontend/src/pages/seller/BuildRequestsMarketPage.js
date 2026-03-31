import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPendingBuildRequests, acceptBuildRequest } from '../../services/apiService';
import ToastNotification from '../../components/ToastNotification';
import { FaMapMarkerAlt, FaRulerCombined, FaMoneyBillWave, FaBed } from 'react-icons/fa';

const BuildRequestsMarketPage = () => {
    const [requests, setRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [acceptingId, setAcceptingId] = useState(null);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });
    const navigate = useNavigate();

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        setIsLoading(true);
        try {
            const response = await getPendingBuildRequests();
            setRequests(response.data);
        } catch (error) {
            console.error("Ошибка загрузки биржи заявок", error);
            setToast({ show: true, message: 'Не удалось загрузить заявки.', type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleAccept = async (id) => {
        setAcceptingId(id);
        try {
            const response = await acceptBuildRequest(id);
            const chatId = response.data.chatId;
            setToast({ show: true, message: 'Заявка принята! Переходим в чат...', type: 'success' });
            
            setTimeout(() => {
                navigate(`/chats/${chatId}`);
            }, 1000);
        } catch (error) {
            setToast({ show: true, message: error.response?.data?.message || 'Ошибка при принятии заявки.', type: 'error' });
            setAcceptingId(null);
        }
    };

    return (
        <div className="container-wide page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ show: false, message: '', type: '' })} />
            
            <div className="profile-header">
                <h1>Биржа заявок на строительство</h1>
            </div>
            
            <p className="settings-description" style={{ marginBottom: '2rem' }}>
                Здесь находятся заявки клиентов, которые хотят построить дом. 
                Нажмите "Взять в работу", чтобы создать проект и начать общение с клиентом в чате.
            </p>

            {isLoading ? (
                <div className="loading-spinner"></div>
            ) : requests.length === 0 ? (
                <div className="empty-state">
                    <h3>Пока нет новых заявок</h3>
                    <p>Как только кто-то из клиентов оставит заявку на постройку, она появится здесь.</p>
                </div>
            ) : (
                <div className="applications-list">
                    {requests.map(req => (
                        <div key={req.id} className="application-card" style={{ flexDirection: 'column' }}>
                            <div className="application-card-body">
                                <div className="card-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '1rem' }}>
                                    <div>
                                        <h3 className="project-title">{req.title}</h3>
                                        <div className="project-price" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <FaMoneyBillWave /> Бюджет: {req.budget.toLocaleString('ru-RU')} BYN
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <span className="status-badge construction" style={{ position: 'static' }}>Ожидает подрядчика</span>
                                        <div className="submission-date" style={{ marginTop: '0.5rem' }}>
                                            От: {new Date(req.createdAt).toLocaleDateString('ru-RU')}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="specs" style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', color: 'var(--secondary-text)' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FaMapMarkerAlt /> {req.address}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FaRulerCombined /> Дом: {req.houseArea} м² {req.plotArea ? `| Участок: ${req.plotArea} сот.` : ''}</span>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><FaBed /> Комнат: {req.roomCount}</span>
                                </div>

                                {req.description && (
                                    <p style={{ lineHeight: '1.6', marginBottom: '1rem' }}><strong>Описание:</strong> {req.description}</p>
                                )}
                                
                                <div style={{ backgroundColor: 'var(--surface-color)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem' }}>
                                    <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--accent-gold)' }}>Данные клиента</h4>
                                    <p style={{ margin: '0 0 0.5rem 0' }}><strong>Имя:</strong> {req.buyerFullName} ({req.buyerPhone})</p>
                                    {req.buyerComment && <p style={{ margin: '0' }}><strong>Комментарий:</strong> {req.buyerComment}</p>}
                                </div>

                                <div className="card-actions" style={{ justifyContent: 'flex-end', marginTop: '0' }}>
                                    <button 
                                        className="cta-button primary" 
                                        onClick={() => handleAccept(req.id)}
                                        disabled={acceptingId === req.id}
                                    >
                                        {acceptingId === req.id ? 'Принимаем...' : 'Взять в работу'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default BuildRequestsMarketPage;