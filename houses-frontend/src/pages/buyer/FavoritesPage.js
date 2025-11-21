import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getFavoriteProjects } from '../../services/apiService';
import { FaEye, FaComment, FaStar } from 'react-icons/fa';

const ProjectCard = ({ project }) => {
    const getStatusBadge = (status) => {
        switch (status) {
            case 'FOR_SALE': return <span className="status-badge sale">В продаже</span>;
            case 'UNDER_CONSTRUCTION': return <span className="status-badge construction">Строится</span>;
            case 'SOLD': return <span className="status-badge sold">Продан</span>;
            default: return null;
        }
    };

    return (
        <Link to={`/projects/${project.id}`} className="project-card-link">
            <div className="catalog-projects-list">
                <div className="project-card">
                    <div className="project-card-header">
                        <img src={`http://localhost:8080${project.primaryImageUrl}`} alt={project.title} />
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
            </div>
        </Link>
    );
};

const FavoritesPage = () => {
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchFavorites = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getFavoriteProjects();
            setProjects(response.data);
        } catch (err) {
            setError('Не удалось загрузить избранные объекты.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFavorites();
    }, [fetchFavorites]);

    return (
        <div className="container-wide page-container">
            <div className="profile-header">
                <h1>Избранное</h1>
            </div>

            {isLoading && <div className="loading-spinner"></div>}
            {error && !isLoading && <p className="message error">{error}</p>}
            
            {!isLoading && !error && projects.length === 0 && (
                <div className="no-projects-placeholder">
                    <h2>У вас нет избранных объектов</h2>
                    <p>Вы можете добавлять объекты в избранное со страницы каталога или со страницы самого объекта.</p>
                     <Link to="/projects" className="cta-button primary">Перейти в каталог</Link>
                </div>
            )}

            {!isLoading && !error && projects.length > 0 && (
                <div className="seller-projects-list">
                    {projects.map(project => (
                        <ProjectCard key={project.id} project={project} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default FavoritesPage;