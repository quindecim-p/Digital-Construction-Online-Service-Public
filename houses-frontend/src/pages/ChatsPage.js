import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getMyChats, getSellerProjects, getBuyerProjectsForFilter } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const ChatCard = ({ chat }) => {
    return (
        <Link to={`/chats/${chat.chatId}`} className="chat-card-link">
            <div className="chat-card">
                <div className="chat-card__main">
                    <h3 className="chat-card__project-title">{chat.projectTitle}</h3>
                    <p className="chat-card__correspondent">
                        Чат с {chat.correspondentRole}: <strong>{chat.correspondentFullName}</strong> ({chat.correspondentLogin})
                    </p>
                </div>
                <div className="chat-card__aside">
                    <span className="chat-card__date">
                        Начат: {new Date(chat.dealStartedAt).toLocaleDateString('ru-RU')}
                    </span>
                    <span className="cta-button secondary small">Перейти в чат</span>
                </div>
            </div>
        </Link>
    );
};

const ChatsPage = () => {
    const [chats, setChats] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [projectsForFilter, setProjectsForFilter] = useState([]);
    const { currentUser } = useAuth();
    
    const initialFilters = { search: '', projectId: '' };
    const [filters, setFilters] = useState(initialFilters);
    const [appliedFilters, setAppliedFilters] = useState(initialFilters);

    const fetchChats = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getMyChats(appliedFilters);
            setChats(response.data);
        } catch (error) {
            console.error("Не удалось загрузить список чатов", error);
        } finally {
            setIsLoading(false);
        }
    }, [appliedFilters]);
    
    useEffect(() => {
        const fetchProjects = async () => {
            if (!currentUser) return;
            try {
                const response = currentUser.role === 'ROLE_SELLER' 
                    ? await getSellerProjects()
                    : await getBuyerProjectsForFilter();
                setProjectsForFilter(response.data);
            } catch (error) {
                console.error("Не удалось загрузить список проектов для фильтра", error);
            }
        };
        fetchProjects();
    }, [currentUser]);

    useEffect(() => {
        fetchChats();
    }, [fetchChats]);

    const handleFilterChange = (e) => { setFilters(prev => ({ ...prev, [e.target.name]: e.target.value })); };
    const handleApplySearch = () => { setAppliedFilters(filters); };
    const handleResetFilters = () => { setFilters(initialFilters); setAppliedFilters(initialFilters); };

    return (
        <div className="container-wide page-container">
            <div className="profile-header"><h1>Мои сделки</h1></div>

            <form className="filters-panel" style={{ margin: '1rem 0' }} onSubmit={(e) => { e.preventDefault(); handleApplySearch(); }}>
                <input
                    type="text"
                    name="search"
                    placeholder="Поиск по собеседнику..."
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="input-field search-field"
                />
                
                <select name="projectId" value={filters.projectId} onChange={handleFilterChange} className="input-field">
                    <option value="">Все объекты</option>
                    {projectsForFilter.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>

                <div className="filter-buttons">
                    <button type="submit" className="cta-button primary">Поиск</button>
                    <button type="button" onClick={handleResetFilters} className="cta-button secondary">Сбросить</button>
                </div>
            </form>

            <div className="chats-list">
                {isLoading ? (
                    <div className="loading-spinner"></div>
                ) : chats.length > 0 ? (
                    chats.map(chat => <ChatCard key={chat.chatId} chat={chat} />)
                ) : (
                    <div className="empty-state">
                        <h3>У вас пока нет активных сделок</h3>
                        <p>После одобрения заявки на покупку здесь появится чат с другой стороной.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatsPage;