import React, { useState, useEffect, useCallback } from 'react';
import { 
    getModerationComments, getModerationReviews, 
    deleteModerationComment, deleteModerationReview, 
    deleteProjectByAdmin, deleteContentByUser 
} from '../../services/apiService';
import ToastNotification from '../../components/ToastNotification';
import Modal from '../../components/Modal';
import { FaSearch, FaTrash, FaFilter, FaComment, FaStar, FaBuilding, FaExclamationTriangle } from 'react-icons/fa';

const AdminModerationPage = () => {
    const [activeTab, setActiveTab] = useState('comments');
    const [items, setItems] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    
    const [searchUser, setSearchUser] = useState('');
    const [appliedSearch, setAppliedSearch] = useState('');
    const [sortDirection, setSortDirection] = useState('DESC');

    const [inputProjectId, setInputProjectId] = useState('');
    
    const [modalState, setModalState] = useState({ type: null, id: null, data: null });
    const [modalError, setModalError] = useState('');

    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const fetchItems = useCallback(async () => {
        setIsLoading(true);
        try {
            const params = { search: appliedSearch, direction: sortDirection };
            let response;
            if (activeTab === 'comments') {
                response = await getModerationComments(params);
            } else {
                response = await getModerationReviews(params);
            }
            setItems(response.data);
        } catch (error) {
            console.error("Ошибка загрузки:", error);
        } finally {
            setIsLoading(false);
        }
    }, [activeTab, appliedSearch, sortDirection]);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleSearch = (e) => {
        e.preventDefault();
        setAppliedSearch(searchUser);
    };

    const handleResetFilters = () => {
        setSearchUser('');
        setAppliedSearch('');
        setSortDirection('DESC');
    };

    const handleCloseModal = () => {
        setModalState({ type: null, id: null, data: null });
        setModalError('');
    };

    const handleDeleteItem = (id) => {
        setModalState({ type: 'deleteItem', id });
    };

    const confirmDeleteItem = async () => {
        try {
            if (activeTab === 'comments') {
                await deleteModerationComment(modalState.id);
            } else {
                await deleteModerationReview(modalState.id);
            }
            setToast({ show: true, type: 'success', message: 'Запись удалена' });
            handleCloseModal();
            fetchItems();
        } catch (error) {
            setToast({ show: true, type: 'error', message: 'Ошибка при удалении' });
        }
    };

    const handleRequestDeleteProject = (e) => {
        e.preventDefault();
        if (!inputProjectId) return;
        setModalState({ type: 'deleteProject', id: inputProjectId });
    };

    const confirmDeleteProject = async () => {
        setModalError('');
        try {
            await deleteProjectByAdmin(modalState.id);
            setToast({ show: true, type: 'success', message: `Проект ID ${modalState.id} удален` });
            setInputProjectId('');
            handleCloseModal();
        } catch (error) {
            setModalError(error.response?.data?.message || 'Ошибка: проект не найден');
        }
    };

    const handleRequestDeleteAll = () => {
        if (!appliedSearch) return;
        setModalState({ type: 'deleteAllUser', data: appliedSearch });
    };

    const confirmDeleteAllByUser = async () => {
        setModalError('');
        try {
            await deleteContentByUser(modalState.data);
            setToast({ show: true, type: 'success', message: `Контент пользователя ${modalState.data} очищен` });
            handleCloseModal();
            fetchItems();
        } catch (error) {
            setModalError('Пользователь не найден или произошла ошибка');
        }
    };

    return (
        <div className="container-wide page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ ...toast, show: false })} />
            
            <div className="profile-header">
                <h1>Модерация контента</h1>
            </div>

            <div className="moderation-tools-panel">
                <div className="tool-section">
                    <h3><FaBuilding /> Удаление объекта</h3>
                    <form onSubmit={handleRequestDeleteProject} className="delete-project-form">
                        <input 
                            type="number" 
                            placeholder="ID объекта" 
                            className="input-field"
                            value={inputProjectId}
                            onChange={(e) => setInputProjectId(e.target.value)}
                            required
                        />
                        <button type="submit" className="cta-button danger small">Удалить</button>
                    </form>
                </div>
            </div>

            <div className="moderation-filters-wrapper">
                <div className="tabs">
                    <button className={`tab-button ${activeTab === 'comments' ? 'active' : ''}`} onClick={() => setActiveTab('comments')}>
                        <FaComment /> Комментарии
                    </button>
                    <button className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
                        <FaStar /> Отзывы
                    </button>
                </div>

                <form onSubmit={handleSearch} className="search-controls">
                    <div className="search-input-wrapper">
                        <FaSearch className="search-icon" />
                        <input 
                            type="text" 
                            placeholder="Логин пользователя..." 
                            className="input-field search-field"
                            value={searchUser}
                            onChange={(e) => setSearchUser(e.target.value)}
                        />
                    </div>
                    
                    <button type="submit" className="cta-button primary">Найти</button>
                    
                    <button type="button" className="cta-button secondary" onClick={handleResetFilters}>
                        Сбросить
                    </button>

                    {appliedSearch && (
                        <div className="delete-all-container">
                            <button 
                                type="button" 
                                className="cta-button danger-outline truncated-btn"
                                onClick={handleRequestDeleteAll}
                                title={`Удалить всё от ${appliedSearch}`}
                            >
                                Удалить всё от <span className="user-highlight">{appliedSearch}</span>
                            </button>
                        </div>
                    )}
                </form>

                <div className="sort-control">
                    <FaFilter />
                    <select className="input-field" value={sortDirection} onChange={(e) => setSortDirection(e.target.value)}>
                        <option value="DESC">Сначала новые</option>
                        <option value="ASC">Сначала старые</option>
                    </select>
                </div>
            </div>

            <div className="moderation-list">
                {isLoading ? (
                    <div className="loading-spinner"></div>
                ) : items.length > 0 ? (
                    items.map(item => (
                        <div key={item.id} className="moderation-card">
                            <div className="moderation-card__header">
                                <div className="moderation-card__author">
                                    <strong>{item.author?.login || 'Unknown'}</strong>
                                    <span className="date">
                                        {new Date(item.createdAt).toLocaleString('ru-RU')}
                                    </span>
                                </div>
                                <div className="moderation-card__type">
                                    {activeTab === 'comments' ? (
                                        <span>Комментарий</span>
                                    ) : (
                                        <span>Отзыв (Оценка: {item.rating})</span>
                                    )}
                                </div>
                            </div>
                            <div className="moderation-card__content">
                                {item.text}
                            </div>
                            <div className="moderation-card__actions">
                                <button className="table-button danger" onClick={() => handleDeleteItem(item.id)}>
                                    <FaTrash /> Удалить
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>Записей не найдено</p>
                    </div>
                )}
            </div>

            <Modal isOpen={modalState.type === 'deleteItem'} onClose={handleCloseModal} title="Удаление записи">
                <p>Вы уверены, что хотите удалить этот {activeTab === 'comments' ? 'комментарий' : 'отзыв'}?</p>
                <div className="modal-actions">
                    <button className="cta-button danger" onClick={confirmDeleteItem}>Удалить</button>
                    <button className="cta-button secondary" onClick={handleCloseModal}>Отмена</button>
                </div>
            </Modal>

            <Modal isOpen={modalState.type === 'deleteProject'} onClose={handleCloseModal} title="Удаление объекта">
                <div className="modal-warning-content">
                    <div className="warning-icon"><FaExclamationTriangle /></div>
                    <p>Вы уверены, что хотите удалить проект с <strong>ID {modalState.id}</strong>?</p>
                    <p className="warning-text">Это действие удалит сам проект, все его фотографии, заявки и комментарии. Восстановить данные будет невозможно.</p>
                </div>
                {modalError && <p className="message error">{modalError}</p>}
                <div className="modal-actions">
                    <button className="cta-button danger" onClick={confirmDeleteProject}>Удалить навсегда</button>
                    <button className="cta-button secondary" onClick={handleCloseModal}>Отмена</button>
                </div>
            </Modal>

            <Modal isOpen={modalState.type === 'deleteAllUser'} onClose={handleCloseModal} title="Массовая очистка">
                <div className="modal-warning-content">
                    <div className="warning-icon"><FaExclamationTriangle /></div>
                    <p>Вы собираетесь удалить <strong>ВСЕ</strong> комментарии и отзывы пользователя:</p>
                    <div className="user-badge truncated-text">{modalState.data}</div>
                    <p className="warning-text">Будут удалены все текстовые сообщения этого пользователя на всем сайте.</p>
                </div>
                {modalError && <p className="message error">{modalError}</p>}
                <div className="modal-actions">
                    <button className="cta-button danger" onClick={confirmDeleteAllByUser}>Очистить контент</button>
                    <button className="cta-button secondary" onClick={handleCloseModal}>Отмена</button>
                </div>
            </Modal>
        </div>
    );
};

export default AdminModerationPage;