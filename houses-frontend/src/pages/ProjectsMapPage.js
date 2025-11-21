import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getProjectsForMap } from '../services/apiService';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const ChangeView = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
};

const ProjectsMapPage = () => {
    const [projects, setProjects] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [activeProjectId, setActiveProjectId] = useState(null);

    const fetchMapProjects = useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await getProjectsForMap();
            setProjects(response.data);
        } catch (err) {
            setError("Не удалось загрузить данные для карты.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchMapProjects();
    }, [fetchMapProjects]);

    const activeProject = projects.find(p => p.id === activeProjectId);
    const mapCenter = activeProject 
        ? [activeProject.latitude, activeProject.longitude] 
        : [53.9045, 27.5615];

    if (isLoading) return <div className="loading-spinner"></div>;
    if (error) return <div className="container-wide page-container"><p className="message error">{error}</p></div>;

    return (
        <div className="map-page-layout">
            <aside className="map-sidebar">
                <div className="sidebar-header">
                    <h2>Все объекты на карте</h2>
                </div>
                <div className="sidebar-project-list">
                    {projects.length > 0 ? (
                        projects.map(project => (
                            <div 
                                key={project.id} 
                                className={`map-project-card ${project.id === activeProjectId ? 'active' : ''}`}
                                onClick={() => setActiveProjectId(project.id)}
                            >
                                <img src={`http://localhost:8080${project.primaryImageUrl}`} alt={project.title} />
                                <div className="map-card-info">
                                    <h4>{project.title}</h4>
                                    <p>{project.price.toLocaleString('ru-RU')} BYN</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="no-projects-message">Нет объектов с указанными координатами.</p>
                    )}
                </div>
            </aside>
            <main className="map-container">
                <MapContainer center={mapCenter} zoom={13} scrollWheelZoom={true} attributionControl={false}>
                    <ChangeView center={mapCenter} zoom={15} />
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {projects.map(project => 
                        (project.latitude && project.longitude) && (
                            <Marker 
                                key={project.id} 
                                position={[project.latitude, project.longitude]}
                                eventHandlers={{ click: () => { setActiveProjectId(project.id); } }}
                            >
                                <Popup>
                                    <div className="map-popup-content">
                                        <h5>{project.title}</h5>
                                        <p>{project.price.toLocaleString('ru-RU')} BYN</p>
                                        <Link to={`/projects/${project.id}`}>Нажмите, чтобы узнать подробнее</Link>
                                    </div>
                                </Popup>
                            </Marker>
                        )
                    )}
                </MapContainer>
            </main>
        </div>
    );
};

export default ProjectsMapPage;