import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom'
import { getSellerApplications, updateApplicationStatus, getSellerProjects } from '../../services/apiService';
import { ApplicationStatus } from '../../utils/enums';
import Modal from '../../components/Modal';

const ApplicationCard = ({ app, onStatusUpdate }) => {
    return (
        <div className="seller-app-card">
            <div className="seller-app-card__main">
                <div className="seller-app-card__project-info">
                    Заявка на объект: <Link to={`/projects/${app.project.id}`}>{app.project.title}</Link>
                </div>
                <div className="seller-app-card__buyer-info">
                    <h4>Данные покупателя:</h4>
                    <p><strong>ФИО:</strong> {app.buyer.firstName} {app.buyer.lastName} ({app.buyer.login})</p>
                    <p><strong>Email:</strong> {app.buyer.email}</p>
                    <p><strong>Телефон:</strong> {app.buyer.phoneNumber}</p>
                    {app.buyerComment && <p><strong>Комментарий:</strong> <em>{app.buyerComment}</em></p>}
                </div>

                <p className="submission-date">Подана: {new Date(app.submittedAt).toLocaleString('ru-RU')}</p>
            </div>
            <div className="seller-app-card__aside">
                {app.status === 'PENDING' && (
                    <div className="actions">
                        <button onClick={() => onStatusUpdate(app.id, ApplicationStatus.APPROVED)} className="cta-button primary small">Одобрить</button>
                        <button onClick={() => onStatusUpdate(app.id, ApplicationStatus.REJECTED)} className="cta-button danger small">Отклонить</button>
                    </div>
                )}
                {(app.status === 'APPROVED' || app.status === 'CLOSED') && app.chatId && (
                    <div className="actions">
                        <Link to={`/chats/${app.chatId}`} className="cta-button primary small">
                            {app.status === 'CLOSED' ? 'Архив сделки' : 'Перейти к сделке'}
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};

const SellerApplicationsPage = () => {
    const [applications, setApplications] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [myProjects, setMyProjects] = useState([]);
    const [modalState, setModalState] = useState({ isOpen: false, applicationId: null, newStatus: null, actionText: '' });

    const initialFilters = {
        search: '',
        projectId: '',
        sortBy: 'submittedAt',
        status: ApplicationStatus.PENDING,
    };

    const [filters, setFilters] = useState(initialFilters);
    const [appliedFilters, setAppliedFilters] = useState(initialFilters);

    const fetchApplications = useCallback(async () => {
        setIsLoading(true);
        const activeFilters = {};

            for (const key in appliedFilters) {
                if (appliedFilters[key] !== '' && appliedFilters[key] !== null) {
                    activeFilters[key] = appliedFilters[key];
                }
            }
            
            if (activeFilters.sortBy) {
                const sortByParts = activeFilters.sortBy.split(',');
                activeFilters.sortBy = sortByParts[0];
                if (sortByParts.length > 1) {
                    activeFilters.direction = sortByParts[1];
                }
            }

            const response = await getSellerApplications(activeFilters);
            
            setApplications(response.data);
            setIsLoading(false);
    }, [appliedFilters]);

    useEffect(() => {
        const fetchProjectsForFilter = async () => {
            const response = await getSellerProjects(); 
            setMyProjects(response.data);
        };
        fetchProjectsForFilter();
    }, []);

    useEffect(() => { fetchApplications(); }, [fetchApplications]);

    const handleFilterChange = (e) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleInstantFilterChange = (name, value) => {
        const newAppliedFilters = { ...appliedFilters, [name]: value };
        setAppliedFilters(newAppliedFilters);
        setFilters(newAppliedFilters); 
    };

    const handleApplySearch = () => {
        setAppliedFilters(filters);
    };

    const handleResetFilters = () => {
        const resetState = { 
            ...initialFilters,
            status: appliedFilters.status
        };
        setFilters(resetState);
        setAppliedFilters(resetState);
    };
    
    const openConfirmationModal = (id, status) => {
        setModalState({ isOpen: true, applicationId: id, newStatus: status, actionText: status === ApplicationStatus.APPROVED ? 'одобрить' : 'отклонить' });
    };

    const closeConfirmationModal = () => { setModalState({ isOpen: false, applicationId: null, newStatus: null, actionText: '' }); };

    const handleUpdateStatus = async () => {
        if (!modalState.applicationId || !modalState.newStatus) return;

        try {
            await updateApplicationStatus(modalState.applicationId, modalState.newStatus);
            fetchApplications();
        } catch (error) {
            alert(error.response?.data?.message || 'Не удалось обновить статус.');
        } finally {
            closeConfirmationModal();
        }
    };

    return (
        <div className="container-wide page-container">
            <div className="profile-header"><h1>Заявки на покупку</h1></div>
            
            <div className="reports-controls">
                <div className="tabs-applications">
                    <button className={`tab-button ${appliedFilters.status === ApplicationStatus.PENDING ? 'active' : ''}`} onClick={() => handleInstantFilterChange('status', ApplicationStatus.PENDING)}>Новые</button>
                    <button className={`tab-button ${appliedFilters.status === ApplicationStatus.APPROVED ? 'active' : ''}`} onClick={() => handleInstantFilterChange('status', ApplicationStatus.APPROVED)}>Одобренные</button>
                    <button className={`tab-button ${appliedFilters.status === ApplicationStatus.REJECTED ? 'active' : ''}`} onClick={() => handleInstantFilterChange('status', ApplicationStatus.REJECTED)}>Отклоненные</button>
                    <button className={`tab-button ${appliedFilters.status === ApplicationStatus.CLOSED ? 'active' : ''}`} onClick={() => handleInstantFilterChange('status', ApplicationStatus.CLOSED)}>Закрытые</button>
                </div>
            </div>

            <form className="filters-panel" style={{ margin: '1rem 0' }} onSubmit={(e) => { e.preventDefault(); handleApplySearch(); }}>
                <input type="text" name="search" placeholder="Поиск по ФИО или телефону..." value={filters.search} onChange={handleFilterChange} className="input-field search-field" />
                
                <select name="projectId" value={filters.projectId} onChange={(e) => handleInstantFilterChange('projectId', e.target.value)} className="input-field">
                    <option value="">Все объекты</option>
                    {myProjects.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
                </select>
                
                <select name="sortBy" value={filters.sortBy} onChange={(e) => handleInstantFilterChange('sortBy', e.target.value)} className="input-field">
                    <option value="submittedAt">Сначала новые</option>
                    <option value="submittedAt,ASC">Сначала старые</option> 
                </select>

                <div className="filter-buttons">
                    <button type="submit" className="cta-button primary">Поиск</button>
                    <button type="button" onClick={handleResetFilters} className="cta-button secondary">Сбросить</button>
                </div>
            </form>

            <div className="seller-applications-list">
                {isLoading ? <div className="loading-spinner"></div>
                : applications.length > 0 ? (
                    applications.map(app => <ApplicationCard key={app.id} app={app} onStatusUpdate={openConfirmationModal} />)
                ) : (
                    <div className="empty-state"><h3>Здесь пока нет заявок</h3></div>
                )}
            </div>

            <Modal isOpen={modalState.isOpen} onClose={closeConfirmationModal} title="Подтверждение действия">
                <p>Вы уверены, что хотите {modalState.actionText} эту заявку?</p>
                <div className="modal-actions">
                    <button className={`cta-button ${modalState.newStatus === ApplicationStatus.APPROVED ? 'primary' : 'danger'}`} 
                        onClick={handleUpdateStatus}>
                        {modalState.actionText.charAt(0).toUpperCase() + modalState.actionText.slice(1)}
                    </button>
                    <button className="cta-button secondary" onClick={closeConfirmationModal}>Отмена</button>
                </div>
            </Modal>
        </div>
    );
};

export default SellerApplicationsPage;