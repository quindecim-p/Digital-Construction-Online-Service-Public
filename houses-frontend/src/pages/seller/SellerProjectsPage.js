import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getSellerProjects } from '../../services/apiService';
import { FaEye, FaComment, FaStar } from 'react-icons/fa';

const SellerProjectsPage = () => {
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const initialFilters = {
        search: '', roomCount: '', minPrice: '', maxPrice: '',
        status: '', floorCount: '', minArea: '', maxArea: ''
    };
    const [filters, setFilters] = useState(initialFilters);
    const [appliedFilters, setAppliedFilters] = useState(initialFilters);
    
    const fetchProjects = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const activeFilters = {};
            for (const key in appliedFilters) {
                if (appliedFilters[key] !== '' && appliedFilters[key] !== null) {
                    activeFilters[key] = appliedFilters[key];
                }
            }
            const response = await getSellerProjects(activeFilters);
            setProjects(response.data);
        } catch (err) {
            setError('Не удалось загрузить проекты. Попробуйте позже.');
        } finally {
            setIsLoading(false);
        }
    }, [appliedFilters]);
    
    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const handleFilterChange = (e) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleApplyFilters = () => {
        setAppliedFilters(filters);
    };

    const handleResetFilters = () => {
        setFilters(initialFilters);
        setAppliedFilters(initialFilters);
    };

    if (isLoading) {
        return <div className="loading-spinner"></div>;
    }

    if (error) {
        return <div className="container page-container"><p className="message error">{error}</p></div>;
    }

    const getStatusBadge = (status) => {
        switch (status) {
            case 'FOR_SALE':
                return <span className="status-badge sale">В продаже</span>;
            case 'UNDER_CONSTRUCTION':
                return <span className="status-badge construction">Строится</span>;
            case 'SOLD':
                return <span className="status-badge sold">Продан</span>;
            default:
                return null;
        }
    };

    return (
        <div className="container-wide page-container seller-projects-page">
            <div className="profile-header">
                <h1>Мои объекты</h1>
                <Link to="/seller/projects/new" className="cta-button primary">Добавить новый</Link>
            </div>

            <div className="filters-panel">
                <input type="text" name="search" placeholder="Поиск по названию или адресу..." value={filters.search} onChange={handleFilterChange} className="input-field search-field" />
                <input type="number" name="minPrice" placeholder="Цена от" value={filters.minPrice} onChange={handleFilterChange} className="input-field" />
                <input type="number" name="maxPrice" placeholder="Цена до" value={filters.maxPrice} onChange={handleFilterChange} className="input-field" />
                <select name="status" value={filters.status} onChange={handleFilterChange} className="input-field">
                    <option value="">Все статусы</option>
                    <option value="FOR_SALE">В продаже</option>
                    <option value="UNDER_CONSTRUCTION">Строится</option>
                    <option value="SOLD">Продан</option>
                </select>
                <input type="number" name="roomCount" placeholder="Комнат" value={filters.roomCount} onChange={handleFilterChange} className="input-field" />
                <div className="filter-buttons">
                    <button onClick={handleApplyFilters} className="cta-button primary">Применить</button>
                    <button onClick={handleResetFilters} className="cta-button secondary">Сбросить</button>
                </div>
            </div>

            {projects.length === 0 ? (
                <div className="no-projects-placeholder">
                    <h2>У вас пока нет добавленных объектов</h2>
                    <p>Нажмите на кнопку, чтобы добавить свой первый дом на продажу.</p>
                    <Link to="/seller/projects/new" className="cta-button primary">
                        Добавить объект
                    </Link>
                </div>
            ) : (
                <div className="seller-projects-list">
                    {projects.map(project => (
                        <Link 
                            to={`/seller/projects/${project.id}`} 
                            key={project.id} 
                            className="project-card-link"
                        >
                            <div className="project-card">
                                <div className="project-card-header">
                                    <img 
                                        src={project.primaryImageUrl 
                                            ? `http://localhost:8080${project.primaryImageUrl}` 
                                            : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
                                        } 
                                        alt={project.title} 
                                    />
                                    {getStatusBadge(project.status)}
                                    <div className="project-card-price-overlay">
                                        {project.price.toLocaleString('ru-RU')} BYN
                                    </div>
                                </div>
                                <div className="project-card-content">
                                    <h3 className="project-card-title">{project.title}</h3>
                                    <p className="project-card-address">{project.address}</p>
                                    
                                    <div className="project-card-footer">
                                        <div className="project-card-specs-stats">
                                            <span><FaEye /> {project.viewCount || 0}</span>
                                            <span><FaComment /> {project.commentCount}</span>
                                            <span><FaStar /> {project.averageRating.toFixed(1)}</span>
                                        </div>
                                        <div className="project-card-specs-stats">
                                            <span>{project.houseArea} м²</span>
                                            <span>{project.roomCount} комн.</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

export default SellerProjectsPage;