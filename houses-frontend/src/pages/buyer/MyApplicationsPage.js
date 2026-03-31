import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getBuyerApplications, cancelApplication, getMyBuildRequests, cancelBuildRequest } from '../../services/apiService';
import Modal from '../../components/Modal';

const STATUS_MAP = {
    PENDING: { text: 'Ожидает', className: 'status-pending' },
    APPROVED: { text: 'В работе', className: 'status-approved' },
    REJECTED: { text: 'Отклонена', className: 'status-rejected' },
    CANCELLED: { text: 'Отменена', className: 'status-cancelled' },
    CLOSED: { text: 'Закрыта', className: 'status-closed' },
    ACCEPTED: { text: 'Подрядчик найден', className: 'status-approved' }
};

const EMPTY_STATE_TEXT_MAP = {
    PENDING: 'ожидающих',
    APPROVED: 'одобренных',
    REJECTED: 'отклоненных',
    CANCELLED: 'отмененных',
    CLOSED: 'закрытых',
    ACCEPTED: 'взятых в работу'
};

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80';

const ApplicationCard = ({ application, onCancel }) => {
    const { projectInfo, status, submittedAt, buyerComment, chatId } = application;
    const statusInfo = STATUS_MAP[status] || { text: status, className: '' };

    const imageUrl = projectInfo.mainImageUrl 
        ? `http://localhost:8080${projectInfo.mainImageUrl}` 
        : FALLBACK_IMAGE;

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
                        <button onClick={() => onCancel(application.id, 'CATALOG')} className="cta-button danger small">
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

const BuildRequestCard = ({ request, onCancel }) => {
    const statusInfo = STATUS_MAP[request.status] || { text: request.status, className: '' };
    
    const imageUrl = request.referenceImageUrl 
        ? `http://localhost:8080${request.referenceImageUrl}` 
        : FALLBACK_IMAGE;

    return (
        <div className="application-card">
            <div className="application-card-image">
                <img src={imageUrl} alt={request.title} />
            </div>
            <div className="application-card-body">
                <div className="card-header">
                    <h3 className="project-title">Индивидуальный проект: {request.title}</h3>
                </div>
                
                <p className="project-price">{request.budget?.toLocaleString('ru-RU')} BYN</p>
                
                <p className="buyer-comment" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                    {request.houseArea} м² • {request.roomCount} комн. • {request.address}
                </p>

                {request.buyerComment && (
                    <p className="buyer-comment">
                        <strong>Ваш комментарий:</strong> {request.buyerComment}
                    </p>
                )}

                <p className="submission-date">Подана: {new Date(request.createdAt).toLocaleString('ru-RU')}</p>

                <p className="application-status-row">
                    Статус: <span className={statusInfo.className}>{statusInfo.text}</span>
                </p>
                
                <div className="card-actions">
                    {request.status === 'PENDING' && (
                        <button onClick={() => onCancel(request.id, 'BUILD')} className="cta-button danger small">
                            Отменить заявку
                        </button>
                    )}
                    {request.status === 'ACCEPTED' && (
                        <Link to="/chats" className="cta-button primary small">
                            Перейти в чаты
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
};


const MyApplicationsPage = () => {
    const [viewMode, setViewMode] = useState('CATALOG');
    
    const [applications, setApplications] = useState([]);
    const [buildRequests, setBuildRequests] = useState([]);
    
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [modalState, setModalState] = useState({ isOpen: false, id: null, type: null });
    
    const initialFilters = { search: '', status: '', sortBy: 'submittedAt' };
    const [filters, setFilters] = useState(initialFilters);
    const [appliedFilters, setAppliedFilters] = useState(initialFilters);

    const fetchApplications = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            if (viewMode === 'CATALOG') {
                const params = {
                    search: appliedFilters.search || null,
                    status: appliedFilters.status || null,
                    sortBy: appliedFilters.sortBy,
                    direction: 'DESC',
                };
                const response = await getBuyerApplications(params);
                setApplications(response.data);
            } else {
                const response = await getMyBuildRequests();
                let filtered = response.data;
                if (appliedFilters.status) {
                    let targetStatus = appliedFilters.status;
                    if (targetStatus === 'APPROVED') targetStatus = 'ACCEPTED';
                    filtered = filtered.filter(r => r.status === targetStatus);
                }
                setBuildRequests(filtered);
            }
        } catch (err) {
            setError('Не удалось загрузить ваши заявки.');
        } finally {
            setIsLoading(false);
        }
    }, [appliedFilters, viewMode]);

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
    
    const handleApplyFilters = () => setAppliedFilters(filters);
    
    const handleResetFilters = () => {
        setFilters(initialFilters);
        setAppliedFilters(initialFilters);
    };

    const handleCancelConfirm = async () => {
        if (!modalState.id) return;
        try {
            if (modalState.type === 'CATALOG') {
                await cancelApplication(modalState.id);
            } else {
                await cancelBuildRequest(modalState.id);
            }
            setModalState({ isOpen: false, id: null, type: null });
            fetchApplications();
        } catch (err) {
            alert(err.response?.data?.message || 'Не удалось отменить заявку.');
        }
    };
    
    const openCancelModal = (id, type) => setModalState({ isOpen: true, id, type });
    const closeCancelModal = () => setModalState({ isOpen: false, id: null, type: null });

    const emptyStateText = filters.status 
        ? `У вас нет ${EMPTY_STATE_TEXT_MAP[filters.status]} заявок` 
        : "У вас пока нет поданных заявок";
    
    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Мои заявки</h1>
            </div>

            <div className="role-selector" style={{ maxWidth: '400px', marginBottom: '2rem' }}>
                <label className={viewMode === 'CATALOG' ? 'active' : ''}>
                    <input type="radio" checked={viewMode === 'CATALOG'} onChange={() => { setViewMode('CATALOG'); handleResetFilters(); }} />
                    Из каталога
                </label>
                <label className={viewMode === 'BUILD' ? 'active' : ''}>
                    <input type="radio" checked={viewMode === 'BUILD'} onChange={() => { setViewMode('BUILD'); handleResetFilters(); }} />
                    Строительство
                </label>
            </div>

            <form className="my-applications-filters" onSubmit={(e) => { e.preventDefault(); handleApplyFilters(); }}>
                {viewMode === 'CATALOG' && (
                    <input type="text" name="search" placeholder="Поиск по названию объекта..." value={filters.search} onChange={handleFilterChange} className="input-field search-field" />
                )}
                
                <div className="tabs">
                    <button type="button" className={`tab-button ${filters.status === '' ? 'active' : ''}`} onClick={() => handleTabClick('')}>Все</button>
                    <button type="button" className={`tab-button ${filters.status === 'PENDING' ? 'active' : ''}`} onClick={() => handleTabClick('PENDING')}>Ожидают</button>
                    <button type="button" className={`tab-button ${filters.status === 'APPROVED' ? 'active' : ''}`} onClick={() => handleTabClick('APPROVED')}>В работе</button>
                    {viewMode === 'CATALOG' && (
                        <button type="button" className={`tab-button ${filters.status === 'REJECTED' ? 'active' : ''}`} onClick={() => handleTabClick('REJECTED')}>Отклонены</button>
                    )}
                    <button type="button" className={`tab-button ${filters.status === 'CANCELLED' ? 'active' : ''}`} onClick={() => handleTabClick('CANCELLED')}>Отмененные</button>
                    {viewMode === 'CATALOG' && (
                        <button type="button" className={`tab-button ${filters.status === 'CLOSED' ? 'active' : ''}`} onClick={() => handleTabClick('CLOSED')}>Закрытые</button>
                    )}
                </div>

                {viewMode === 'CATALOG' && (
                    <div className="sort-and-buttons">
                        <select name="sortBy" value={filters.sortBy} onChange={handleFilterChange} className="input-field">
                            <option value="submittedAt">Сначала новые</option>
                            <option value="project.price">Сначала дорогие</option>
                        </select>
                        <button type="submit" className="cta-button primary">Применить</button>
                        <button type="button" onClick={handleResetFilters} className="cta-button secondary">Сбросить</button>
                    </div>
                )}
            </form>
            
            {error && <p className="message error">{error}</p>}

            <div className="applications-list">
                {isLoading ? ( <div className="loading-spinner"></div> ) 
                : viewMode === 'CATALOG' ? ( 
                    applications.length > 0 ? ( applications.map(app => <ApplicationCard key={app.id} application={app} onCancel={openCancelModal} />) ) 
                    : ( 
                        <div className="empty-state">
                            <h3>{emptyStateText}</h3>
                            <p>Попробуйте сбросить фильтры или найти недвижимость в каталоге.</p>
                            <Link to="/projects" className="cta-button primary">Перейти в каталог</Link>
                        </div> 
                    )
                ) : (
                    buildRequests.length > 0 ? ( buildRequests.map(req => <BuildRequestCard key={req.id} request={req} onCancel={openCancelModal} />) ) 
                    : ( 
                        <div className="empty-state">
                            <h3>{emptyStateText}</h3>
                            <p>У вас нет заявок на индивидуальное строительство с такими параметрами.</p>
                            <Link to="/build-request/new" className="cta-button primary">Заказать постройку</Link>
                        </div> 
                    )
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