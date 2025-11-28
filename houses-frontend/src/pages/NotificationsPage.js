import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getNotifications, markNotificationsAsRead, markOneNotificationAsRead } from '../services/apiService';
import { useNotifications } from '../context/NotificationContext';
import { FaClock, FaCheckDouble, FaEnvelopeOpen, FaEnvelope } from 'react-icons/fa';

const NotificationsPage = () => {
    const [notifications, setNotifications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const { fetchUnreadCount } = useNotifications();
    const navigate = useNavigate();

    const [filter, setFilter] = useState('ALL');
    const [sortOrder, setSortOrder] = useState('NEWEST');

    const fetchNotifs = async () => {
        setIsLoading(true);
        try {
            const response = await getNotifications();
            setNotifications(response.data);
        } catch (error) {
            console.error("Ошибка загрузки", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifs();
    }, []);

    const handleMarkAllRead = async () => {
        try {
            await markNotificationsAsRead();
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
            fetchUnreadCount();
        } catch (error) {
            console.error("Ошибка", error);
        }
    };

    const handleNotificationClick = async (notification) => {
        if (!notification.read) {
            try {
                await markOneNotificationAsRead(notification.id);
                fetchUnreadCount();
            } catch (e) { console.error(e); }
        }

        switch (notification.type) {
            case 'APPLICATION':
                navigate('/my-applications'); 
                break;
            case 'CHAT':
                navigate(`/chats/${notification.referenceId}`);
                break;
            case 'COMMENT':
            case 'REVIEW':
                navigate(`/projects/${notification.referenceId}`);
                break;
            default:
                fetchNotifs();
                break;
        }
    };

    const processedNotifications = useMemo(() => {
        let result = [...notifications];

        if (filter === 'UNREAD') {
            result = result.filter(n => !n.read);
        } else if (filter === 'READ') {
            result = result.filter(n => n.read);
        }

        result.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return sortOrder === 'NEWEST' ? dateB - dateA : dateA - dateB;
        });

        return result;
    }, [notifications, filter, sortOrder]);

    return (
        <div className="container page-container">
            <div className="profile-header">
                <h1>Уведомления</h1>
                {notifications.some(n => !n.read) && (
                    <button onClick={handleMarkAllRead} className="cta-button secondary small">
                        <FaCheckDouble /> Прочитать все
                    </button>
                )}
            </div>

            <div className="notifications-controls">
                <div className="tabs-notifications">
                    <button className={`tab-button ${filter === 'ALL' ? 'active' : ''}`} onClick={() => setFilter('ALL')}>Все</button>
                    <button className={`tab-button ${filter === 'UNREAD' ? 'active' : ''}`} onClick={() => setFilter('UNREAD')}>Непрочитанные</button>
                    <button className={`tab-button ${filter === 'READ' ? 'active' : ''}`} onClick={() => setFilter('READ')}>Прочитанные</button>
                </div>
                
                <select className="input-field sort-select" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                    <option value="NEWEST">Сначала новые</option>
                    <option value="OLDEST">Сначала старые</option>
                </select>
            </div>

            {isLoading ? (
                <div className="loading-spinner"></div>
            ) : processedNotifications.length > 0 ? (
                <div className="notifications-list">
                    {processedNotifications.map(item => (
                        <div 
                            key={item.id} 
                            className={`notification-card ${item.read ? 'read' : 'unread'}`}
                            onClick={() => handleNotificationClick(item)}
                        >
                            <div className="notification-icon">
                                {item.read ? <FaEnvelopeOpen /> : <FaEnvelope />}
                            </div>
                            <div className="notification-content">
                                <p className="notification-message">{item.message}</p>
                                <span className="notification-date">
                                    <FaClock style={{marginRight: '5px'}} />
                                    {new Date(item.createdAt).toLocaleString('ru-RU')}
                                    {!item.read && <span className="new-badge">Новое</span>}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="empty-state">
                    <h3>Уведомлений нет</h3>
                    <p>В этом разделе пока пусто.</p>
                </div>
            )}
        </div>
    );
};

export default NotificationsPage;