import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getBuyerApplications, cancelApplication } from '../../services/apiService';
import Modal from '../../components/Modal';

const STATUS_MAP = {
    PENDING: { text: 'Ожидает', className: 'status-pending' },
    APPROVED: { text: 'Одобрена', className: 'status-approved' },
    REJECTED: { text: 'Отклонена', className: 'status-rejected' },
    CANCELLED: { text: 'Отменена', className: 'status-cancelled' },
    CLOSED: { text: 'Закрыта', className: 'status-closed' }
};

const EMPTY_STATE_TEXT_MAP = {
    PENDING: 'ожидающих',
    APPROVED: 'одобренных',
    REJECTED: 'отклоненных',
    CANCELLED: 'отмененных',
    CLOSED: 'закрытых'
};

const ApplicationCard = ({ application, onCancel }) => {
    const { projectInfo, status, submittedAt, buyerComment, chatId } = application;
    const statusInfo = STATUS_MAP[status] || { text: status, className: '' };

    const imageUrl = projectInfo.mainImageUrl 
        ? `http://localhost:8080${projectInfo.mainImageUrl}` 
        : 'https://via.placeholder.com/300x200/1E1E1E/EAEAEA?text=PrimeEstates';

    return (
        <div className="application-card">
            <div className="application-card-image">
                <img src={imageUrl} alt={projectInfo.title} />
            </div>
            <div className="application-card-body">
                <div className="card-header">
                    <h3 className="project-title">{projectInfo.title}</h3>
                </div>
                
                <p className="project-price">{projectInfo.price?.toLocaleString('ru-RU')} BYN</p>

                {buyerComment && (
                    <p className="buyer-comment">
                        <strong>Ваш комментарий:</strong> {buyerComment}
                    </p>
                )}

                <p className="submission-date">Подана: {new Date(submittedAt).toLocaleString('ru-RU')}</p>

                <p className="application-status-row">
                    Статус: <span className={statusInfo.className}>{statusInfo.text}</span>
                </p>
                
                <div className="card-actions">
                    <Link to={`/projects/${projectInfo.id}`} className="cta-button secondary small">Перейти к объекту</Link>
                    {status === 'PENDING' && (
                        <button onClick={() => onCancel(application.id)} className="cta-button danger small">
                            Отменить заявку
                        </button>
                    )}
                    {(status === 'APPROVED' || status === 'CLOSED') && chatId && (
                        <Link to={`/chats/${chatId}`} className="cta-button primary small">
                            {status === 'CLOSED' ? 'Архив сделки' : 'Перейти к сделке'}
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};


const MyApplicationsPage = () => {
    const [applications, setApplications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [modalState, setModalState] = useState({ isOpen: false, applicationId: null });
    
    const initialFilters = {
        search: '',
        status: '',
        sortBy: 'submittedAt',
    };

    const [filters, setFilters] = useState(initialFilters);
    const [appliedFilters, setAppliedFilters] = useState(initialFilters);

    const fetchApplications = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const params = {
                search: appliedFilters.search || null,
                status: appliedFilters.status || null,
                sortBy: appliedFilters.sortBy,
                direction: 'DESC',
            };
            const response = await getBuyerApplications(params);
            setApplications(response.data);
        } catch (err) {
            setError('Не удалось загрузить ваши заявки.');
        } finally {
            setIsLoading(false);
        }
    }, [appliedFilters]);

    useEffect(() => {
        fetchApplications();
    }, [fetchApplications]);

    const handleFilterChange = (e) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleTabClick = (status) => {
        setFilters(prev => ({ ...prev, status }));
        setAppliedFilters(prev => ({ ...prev, status }));
    };
    
    const handleApplyFilters = () => {
        setAppliedFilters(filters);
    };

    const handleResetFilters = () => {
        setFilters(initialFilters);
        setAppliedFilters(initialFilters);
    };

    const handleCancelConfirm = async () => {
        if (!modalState.applicationId) return;
        try {
            await cancelApplication(modalState.applicationId);
            setModalState({ isOpen: false, applicationId: null });
            fetchApplications();
        } catch (err) {
            alert(err.response?.data?.message || 'Не удалось отменить заявку.');
        }
    };
    
    const openCancelModal = (id) => setModalState({ isOpen: true, applicationId: id });
    const closeCancelModal = () => setModalState({ isOpen: false, applicationId: null });

    const emptyStateText = filters.status 
        ? `У вас нет ${EMPTY_STATE_TEXT_MAP[filters.status]} заявок` 
        : "У вас пока нет поданных заявок";
    
    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Мои заявки</h1>
            </div>

            <form className="my-applications-filters" onSubmit={(e) => { e.preventDefault(); handleApplyFilters(); }}>
                <input
                    type="text"
                    name="search"
                    placeholder="Поиск по названию объекта..."
                    value={filters.search}
                    onChange={handleFilterChange}
                    className="input-field search-field"
                />
                
                <div className="tabs">
                    <button type="button" className={`tab-button ${filters.status === '' ? 'active' : ''}`} onClick={() => handleTabClick('')}>Все</button>
                    <button type="button" className={`tab-button ${filters.status === 'PENDING' ? 'active' : ''}`} onClick={() => handleTabClick('PENDING')}>Ожидают</button>
                    <button type="button" className={`tab-button ${filters.status === 'APPROVED' ? 'active' : ''}`} onClick={() => handleTabClick('APPROVED')}>Одобрены</button>
                    <button type="button" className={`tab-button ${filters.status === 'REJECTED' ? 'active' : ''}`} onClick={() => handleTabClick('REJECTED')}>Отклонены</button>
                    <button type="button" className={`tab-button ${filters.status === 'CANCELLED' ? 'active' : ''}`} onClick={() => handleTabClick('CANCELLED')}>Отмененные</button>
                    <button type="button" className={`tab-button ${filters.status === 'CLOSED' ? 'active' : ''}`} onClick={() => handleTabClick('CLOSED')}>Закрытые</button>
                </div>

                <div className="sort-and-buttons">
                    <select
                        name="sortBy"
                        value={filters.sortBy}
                        onChange={handleFilterChange}
                        className="input-field"
                    >
                        <option value="submittedAt">Сначала новые</option>
                        <option value="project.price">Сначала дорогие</option>
                    </select>

                    <button type="submit" className="cta-button primary">Применить</button>
                    <button type="button" onClick={handleResetFilters} className="cta-button secondary">Сбросить</button>
                </div>
            </form>
            
            {error && <p className="message error">{error}</p>}

            <div className="applications-list">
                {isLoading ? ( <p>Загрузка заявок...</p> ) 
                : applications.length > 0 ? ( applications.map(app => <ApplicationCard key={app.id} application={app} onCancel={openCancelModal} />) ) 
                : ( 
                    <div className="empty-state">
                        <h3>{emptyStateText}</h3>
                        <p>Попробуйте сбросить фильтры или найти недвижимость в каталоге.</p>
                        <Link to="/projects" className="cta-button primary">Перейти в каталог</Link>
                    </div> 
                )}
            </div>

            <Modal isOpen={modalState.isOpen} onClose={closeCancelModal} title="Подтверждение отмены">
                <p>Вы уверены, что хотите отменить эту заявку? Это действие необратимо.</p>
                <div className="modal-actions">
                    <button className="cta-button secondary" onClick={closeCancelModal}>Назад</button>
                    <button className="cta-button danger" onClick={handleCancelConfirm}>Отменить заявку</button>
                </div>
            </Modal>
        </div>
    );
};

export default MyApplicationsPage;