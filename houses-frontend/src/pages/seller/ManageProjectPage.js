import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProjectDetails, addComment, deleteProject } from '../../services/apiService';
import Modal from '../../components/Modal';

import "react-responsive-carousel/lib/styles/carousel.min.css"; 
import { Carousel } from 'react-responsive-carousel';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

const ManageProjectPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    const [modalState, setModalState] = useState({ isOpen: false });

    const openDeleteModal = () => setModalState({ isOpen: true });
    const closeDeleteModal = () => setModalState({ isOpen: false });

    const handleDeleteProject = async () => {
        try {
            await deleteProject(id);
            closeDeleteModal();
            navigate('/seller/projects');
        } catch (err) {
            alert(err.response?.data?.message || 'Не удалось удалить объект.');
        }
    };

    const fetchProject = useCallback(async () => {
        try {
            const response = await getProjectDetails(id);
            setProject(response.data);
        } catch (err) {
            setError('Не удалось загрузить данные об объекте.');
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchProject();
    }, [fetchProject]);
    
    const handleAddComment = async (text, parentId = null) => {
        if (!text.trim()) return;
        try {
            await addComment(id, { text, parentId });
            fetchProject();
        } catch (error) {
            console.error("Ошибка при добавлении комментария:", error);
            alert(error.response?.data?.message || "Не удалось отправить комментарий");
        }
    };

    if (isLoading) return <div className="loading-spinner"></div>;
    if (error) return <div className="container-wide page-container"><p className="message error">{error}</p></div>;
    if (!project) return null;

    const position = [project.latitude || 53.9045, project.longitude || 27.5615];

    return (
        <div className="container-wide page-container project-details-page">
            <div className="project-details-header">
                <h1>{project.title}</h1>
                <div className="project-details-actions">
                    <Link to={`/seller/projects/${id}/edit`} className="cta-button secondary">Редактировать</Link>
                    <Link to={`/seller/projects/${id}/applications`} className="cta-button primary">Просмотреть заявки</Link>
                </div>
            </div>

            <div className="project-details-layout">
                <div className="project-gallery">
                    <Carousel showThumbs={false} infiniteLoop useKeyboardArrows autoPlay>
                        {(project.images || []).map((image, index) => (
                            <div key={image.id || index}>
                                <img src={`http://localhost:8080${image.url}`} alt={`Фото ${index + 1}`} />
                            </div>
                        ))}
                    </Carousel>
                </div>
                <div className="project-info">
                    <div className="info-section">
                        <p className="price">{project.price.toLocaleString('ru-RU')} BYN</p>
                        <p className="address">{project.address}</p>
                    </div>
                    <div className="info-section specs">
                        <div><span>Площадь дома</span><strong>{project.houseArea} м²</strong></div>
                        <div><span>Площадь участка</span><strong>{project.plotArea || '—'} сот.</strong></div>
                        <div><span>Комнаты</span><strong>{project.roomCount}</strong></div>
                        <div><span>Этажи</span><strong>{project.floorCount || 1}</strong></div>
                    </div>
                </div>
            </div>

            <div className="project-description-section">
                <h3>Описание</h3>
                <p>{project.description}</p>
            </div>

            {project && project.seller && (
                <div className="project-seller-section">
                    <h3>Продавец</h3>
                    <div className="seller-info-content">
                        <div className="seller-avatar">{project.seller.firstName && project.seller.firstName.charAt(0)}</div>
                        <div className="seller-details">
                            <div className="seller-name">{project.seller.firstName} {project.seller.lastName}</div>
                            {project.seller.companyName && <div className="seller-company">{project.seller.companyName}</div>}
                            <div className="seller-contacts">
                                <a href={`mailto:${project.seller.email}`}>{project.seller.email}</a>
                                <a href={`tel:${project.seller.phoneNumber}`}>{project.seller.phoneNumber}</a>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="project-map-section">
                <h3>Расположение на карте</h3>
                <MapContainer center={position} zoom={15} scrollWheelZoom={true} attributionControl={false} style={{ height: '400px', width: '100%' }}>
                    <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={position}><Popup>{project.address}</Popup></Marker>
                </MapContainer>
            </div>

            <div className="project-comments-section">
                <h3>Обсуждение</h3>
                <CommentForm onSubmit={handleAddComment} />
                <div className="comments-list">
                    {(project.comments || []).map(comment => (
                        <CommentItem key={comment.id} comment={comment} onReply={handleAddComment} />
                    ))}
                </div>
            </div>

            <div className="danger-zone project-danger-zone">
                <h3>Зона опасности</h3>
                <div className="danger-zone-item">
                    <div>
                        <h4>Удалить объект</h4>
                        <p>Это действие невозможно отменить. Все данные будут безвозвратно удалены.</p>
                    </div>
                    <button onClick={openDeleteModal} className="cta-button danger">Удалить</button>
                </div>
            </div>

            <Modal isOpen={modalState.isOpen} onClose={closeDeleteModal} title="Подтверждение удаления">
                <p>Вы уверены, что хотите навсегда удалить этот объект? Все связанные с ним данные будут потеряны.</p>
                <div className="modal-actions">
                    <button className="cta-button secondary" onClick={closeDeleteModal}>Отмена</button>
                    <button className="cta-button danger" onClick={handleDeleteProject}>Удалить</button>
                </div>
            </Modal>
        </div>
    );
};

const CommentForm = ({ onSubmit, parentId = null, onCancel }) => {
    const [text, setText] = useState('');
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(text, parentId);
        setText('');
        if(onCancel) onCancel();
    };
    return (
        <form onSubmit={handleSubmit} className="comment-form">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Напишите ваш комментарий..."
                required
            />
            <div className="comment-form-actions">
                {onCancel && <button type="button" onClick={onCancel} className="cta-button secondary small">Отмена</button>}
                <button type="submit" className="cta-button primary small">Отправить</button>
            </div>
        </form>
    );
};

const CommentItem = ({ comment, onReply }) => {
    const [isReplying, setIsReplying] = useState(false);
    return (
        <div className="comment-item">
            <div className="comment-header">
                <span className="comment-author">{comment.author.login}</span>
                <span className="comment-date">{new Date(comment.createdAt).toLocaleString()}</span>
            </div>
            <p className="comment-text">{comment.text}</p>
            <button onClick={() => setIsReplying(!isReplying)} className="reply-button">Ответить</button>
            
            {isReplying && (
                <div className="reply-form-container">
                    <CommentForm
                        parentId={comment.id}
                        onSubmit={onReply}
                        onCancel={() => setIsReplying(false)}
                    />
                </div>
            )}
            
            {comment.replies && comment.replies.length > 0 && (
                <div className="comment-replies">
                    {comment.replies.map(reply => (
                        <CommentItem key={reply.id} comment={reply} onReply={onReply} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ManageProjectPage;