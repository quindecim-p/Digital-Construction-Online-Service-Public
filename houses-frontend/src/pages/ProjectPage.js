import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProjectDetails, addComment, deleteProject, toggleFavorite, addReview } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import { FaHeart, FaStar } from 'react-icons/fa';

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

const CommentForm = ({ onSubmit, parentId = null, onCancel }) => {
    const [text, setText] = useState('');
    const handleSubmit = (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onSubmit(text, parentId);
        setText('');
        if(onCancel) onCancel();
    };
    return (
        <form onSubmit={handleSubmit} className="comment-form">
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Напишите ваш комментарий..." required />
            <div className="comment-form-actions">
                {onCancel && <button type="button" onClick={onCancel} className="cta-button secondary small">Отмена</button>}
                <button type="submit" className="cta-button primary small">Отправить</button>
            </div>
        </form>
    );
};

const CommentItem = ({ comment, onReply, canReply }) => {
    const [isReplying, setIsReplying] = useState(false);
    return (
        <div className="comment-item">
            <div className="comment-header">
                <span className="comment-author">{comment.author.login}</span>
                <span className="comment-date">{new Date(comment.createdAt).toLocaleString()}</span>
            </div>
            <p className="comment-text">{comment.text}</p>
            
            {canReply && (
                <button onClick={() => setIsReplying(!isReplying)} className="reply-button">Ответить</button>
            )}

            {isReplying && (
                <div className="reply-form-container">
                    <CommentForm parentId={comment.id} onSubmit={onReply} onCancel={() => setIsReplying(false)} />
                </div>
            )}
            {comment.replies && comment.replies.length > 0 && (
                <div className="comment-replies">
                    {comment.replies.map(reply => ( 
                        <CommentItem key={reply.id} comment={reply} onReply={onReply} canReply={canReply} /> 
                    ))}
                </div>
            )}
        </div>
    );
};

const ReviewForm = ({ onSubmit }) => {
    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (rating === 0) {
            alert("Пожалуйста, поставьте оценку.");
            return;
        }
        onSubmit(rating, text);
        setRating(0);
        setText('');
    };

    return (
        <form onSubmit={handleSubmit} className="review-form">
            <div className="input-group">
                <label className="input-label">Ваша оценка</label>
                <div className="star-rating">
                    {[1, 2, 3, 4, 5].map(star => (
                        <FaStar
                            key={star}
                            className="star"
                            color={(hoverRating || rating) >= star ? "#ffc107" : "#e4e5e9"}
                            onClick={() => setRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                        />
                    ))}
                </div>
            </div>
            <div className="input-group">
                <label className="input-label">Ваш отзыв (необязательно)</label>
                <textarea value={text} onChange={(e) => setText(e.target.value)} className="input-field" rows="4" placeholder="Поделитесь вашими впечатлениями..."></textarea>
            </div>
            <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                <button type="submit" className="cta-button primary">Отправить отзыв</button>
            </div>
        </form>
    );
};

const ReviewItem = ({ review }) => {
    return (
        <div className="review-item">
            <div className="review-header">
                <span className="review-author">{review.author.login}</span>
                <div className="star-rating static">
                    {[1, 2, 3, 4, 5].map(star => (
                        <FaStar key={star} className="star-small" color={review.rating >= star ? "#ffc107" : "#e4e5e9"} />
                    ))}
                </div>
            </div>
            <span className="review-date">{new Date(review.createdAt).toLocaleDateString()}</span>
            {review.text && <p className="review-text">{review.text}</p>}
        </div>
    );
};

const PaginatedList = ({ items, renderItem, initialVisible = 5 }) => {
    const [visibleCount, setVisibleCount] = useState(initialVisible);

    const handleLoadMore = () => {
        setVisibleCount(prevCount => prevCount + initialVisible);
    };

    const visibleItems = items.slice(0, visibleCount);
    const hasMore = items.length > visibleCount;

    return (
        <>
            <div className="items-list">
                {visibleItems.length > 0 ? (
                    visibleItems.map(item => renderItem(item))
                ) : (
                    <p className="text-muted">Записей пока нет.</p>
                )}
            </div>
            {hasMore && (
                <div className="load-more-container">
                    <button onClick={handleLoadMore} className="cta-button secondary">
                        Показать еще
                    </button>
                </div>
            )}
        </>
    );
};

const ProjectPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const [project, setProject] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [modalState, setModalState] = useState({ isOpen: false });
    const [isFavorite, setIsFavorite] = useState(false);

    const [activeTab, setActiveTab] = useState('reviews');

    const fetchProject = useCallback(async () => {
        try {
            const response = await getProjectDetails(id);
            setProject(response.data);
            setIsFavorite(response.data.isFavorite);
        } catch (err) {
            setError('Не удалось загрузить данные об объекте.');
        } finally {
            setIsLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchProject();
    }, [fetchProject]);

    const handleToggleFavorite = async () => {
        if (!currentUser) { navigate('/login'); return; }
        try {
            await toggleFavorite(id);
            setIsFavorite(prev => !prev);
        } catch (error) { alert("Не удалось обновить избранное."); }
    };

    const handleAddComment = async (text, parentId = null) => {
        try { await addComment(id, { text, parentId }); fetchProject(); }
        catch (error) { alert(error.response?.data?.message || "Не удалось отправить комментарий."); }
    };

    const handleAddReview = async (rating, text) => {
        try { await addReview(id, { rating, text }); fetchProject(); }
        catch (error) { alert(error.response?.data?.message || "Не удалось отправить отзыв."); }
    };

    const handleDeleteProject = async () => {
        try { await deleteProject(id); closeDeleteModal(); navigate('/seller/projects'); }
        catch (err) { alert(err.response?.data?.message || 'Не удалось удалить объект.'); }
    };
    
    const openDeleteModal = () => setModalState({ isOpen: true });
    const closeDeleteModal = () => setModalState({ isOpen: false });

    if (isLoading) return <div className="loading-spinner"></div>;
    if (error) return <div className="container-wide page-container"><p className="message error">{error}</p></div>;
    if (!project) return null;

    const isOwner = project.isOwner;
    const isBuyer = currentUser?.role === 'ROLE_BUYER';
    const position = [project.latitude || 53.9045, project.longitude || 27.5615];
    const reviews = project.reviews || [];
    const comments = project.comments || [];

    return (
        <div className="container-wide page-container project-details-page">
            <div className="project-details-header">
                <h1>{project.title}</h1>
                <div className="project-details-actions">
                    {!currentUser ? (
                        <Link to="/login" className="cta-button primary">Войдите, чтобы подать заявку</Link>
                    ) : isOwner ? (
                        <>
                            <Link to={`/seller/projects/${id}/edit`} className="cta-button secondary">Редактировать</Link>
                            <Link to={`/seller/applications`} className="cta-button primary">Просмотреть заявки</Link>
                        </>
                    ) : isBuyer ? (
                        <>
                            <button onClick={handleToggleFavorite} className={`cta-button favorite-button ${isFavorite ? 'active' : ''}`}>
                                <FaHeart /> {isFavorite ? 'В избранном' : 'В избранное'}
                            </button>
                            {project.status === 'FOR_SALE' ? (
                                <Link to={`/projects/${id}/apply`} className="cta-button primary">Отправить заявку</Link>
                            ) : (
                                <button className="cta-button primary" disabled>Не в продаже</button>
                            )}
                        </>
                    ) : (
                        null 
                    )}
                </div>
            </div>

            <div className="project-details-layout">
                <div className="project-gallery">
                    {project.images && project.images.length > 0 ? (
                        <Carousel showThumbs={false} infiniteLoop useKeyboardArrows autoPlay>
                            {project.images.map((image, index) => ( 
                                <div key={image.id || index}>
                                    <img src={`http://localhost:8080${image.url}`} alt={`Фото ${index + 1}`} />
                                </div> 
                            ))}
                        </Carousel>
                    ) : (
                        <div>
                            <img 
                                src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                                alt="Проект без фото" 
                                style={{ width: '100%', borderRadius: '12px', objectFit: 'cover', maxHeight: '600px' }} 
                            />
                        </div>
                    )}
                </div>
                <div className="project-info">
                    <div className="info-section"><p className="price">{project.price.toLocaleString('ru-RU')} BYN</p><p className="address">{project.address}</p></div>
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

            {project.seller && (
                 <div className="project-seller-section">
                    <h3>Подрядчик</h3>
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

            <div className="project-map-section"><h3>Расположение на карте</h3><MapContainer center={position} zoom={15} scrollWheelZoom={true} attributionControl={false} style={{ height: '400px', width: '100%' }}><TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" /><Marker position={position}><Popup>{project.address}</Popup></Marker></MapContainer></div>
            
           <div className="project-tabs">
                <div className="project-tabs__list">
                    <button className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
                        Отзывы ({reviews.length})
                    </button>
                    <button className={`tab-button ${activeTab === 'comments' ? 'active' : ''}`} onClick={() => setActiveTab('comments')}>
                        Обсуждение ({comments.length})
                    </button>
                </div>

                <div className="project-tabs__content">
                    {activeTab === 'reviews' && (
                        <div className="project-reviews-section">
                            {isBuyer && <ReviewForm onSubmit={handleAddReview} />}
                            <PaginatedList
                                items={reviews}
                                renderItem={review => <ReviewItem key={review.id} review={review} />}
                                initialVisible={5}
                            />
                        </div>
                    )}

                    {activeTab === 'comments' && (
                        <div className="project-comments-section">
                            {isBuyer && <CommentForm onSubmit={handleAddComment} />}
                            <PaginatedList
                                items={comments}
                                renderItem={comment => (
                                    <CommentItem 
                                        key={comment.id} 
                                        comment={comment} 
                                        onReply={handleAddComment} 
                                        canReply={isBuyer || isOwner}
                                    />
                                )}
                                initialVisible={5}
                            />
                        </div>
                    )}
                </div>
            </div>

            {isOwner && (
                <div className="danger-zone project-danger-zone">
                    <h3>Зона опасности</h3>
                    <div className="danger-zone-item">
                        <div><h4>Удалить объект</h4><p>Это действие невозможно отменить.</p></div>
                        <button onClick={openDeleteModal} className="cta-button danger">Удалить</button>
                    </div>
                </div>
            )}

            <Modal isOpen={modalState.isOpen} onClose={closeDeleteModal} title="Подтверждение удаления">
                 <p>Вы уверены, что хотите навсегда удалить этот объект?</p>
                <div className="modal-actions">
                    <button className="cta-button secondary" onClick={closeDeleteModal}>Отмена</button>
                    <button className="cta-button danger" onClick={handleDeleteProject}>Удалить</button>
                </div>
            </Modal>
        </div>
    );
};

export default ProjectPage;