import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCatalogProjects } from '../services/apiService';
import { 
    FaHome, FaKey, FaHandshake, FaShieldAlt, FaUserTie, 
    FaChartLine, FaArrowRight 
} from 'react-icons/fa';

const HomePage = ({ user }) => {
    const [recentProjects, setRecentProjects] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRecent = async () => {
            try {
                const response = await getCatalogProjects({ status: 'FOR_SALE' });
                setRecentProjects(response.data.slice(0, 3));
            } catch (error) {
                console.error("Ошибка загрузки проектов", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRecent();
    }, []);

    return (
        <div className="home-page">
            
            <section className="hero-section">
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <h1 className="hero-title">
                        Искусство жить <span className="text-gold">исключительно</span>
                    </h1>
                    <p className="hero-subtitle">
                        PrimeEstates открывает двери в мир элитной недвижимости. 
                        Технологии, комфорт и безупречный сервис на каждом этапе сделки.
                    </p>
                    <div className="hero-actions">
                        <Link to="/projects" className="cta-button primary big-btn">
                            Перейти в каталог
                        </Link>
                        {!user && (
                            <Link to="/register" className="cta-button secondary big-btn">
                                Стать партнером
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            <section className="stats-banner">
                <div className="container-wide stats-wrapper">
                    <div className="stat-item">
                        <span className="stat-number">15+</span>
                        <span className="stat-label">Лет на рынке</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">1.2k</span>
                        <span className="stat-label">Закрытых сделок</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">350M</span>
                        <span className="stat-label">BYN Оборот</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">4.9</span>
                        <span className="stat-label">Рейтинг доверия</span>
                    </div>
                </div>
            </section>

            <section className="section-dark">
                <div className="container-wide">
                    <h2 className="section-heading">Почему выбирают <span className="text-gold">PrimeEstates</span></h2>
                    <div className="benefits-grid">
                        <div className="benefit-card">
                            <FaShieldAlt className="benefit-icon" />
                            <h3>Безопасность сделок</h3>
                            <p>Мы проверяем каждый объект и каждого участника. Ваши инвестиции под надежной юридической защитой нашей платформы.</p>
                        </div>
                        <div className="benefit-card">
                            <FaChartLine className="benefit-icon" />
                            <h3>Честная оценка</h3>
                            <p>Используем алгоритмы Big Data для анализа рынка, чтобы вы покупали по реальной цене и продавали с максимальной выгодой.</p>
                        </div>
                        <div className="benefit-card">
                            <FaUserTie className="benefit-icon" />
                            <h3>Персональный сервис</h3>
                            <p>За каждым клиентом закрепляется менеджер. Мы на связи 24/7, чтобы решить любой вопрос: от ипотеки до дизайна.</p>
                        </div>
                        <div className="benefit-card">
                            <FaKey className="benefit-icon" />
                            <h3>Эксклюзивная база</h3>
                            <p>Доступ к закрытым продажам (Off-market), которые не попадают на публичные площадки. Только для наших клиентов.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section-light">
                <div className="container-wide">
                    <div className="section-header-row">
                        <h2 className="section-heading text-dark">Новые поступления</h2>
                        <Link to="/projects" className="link-arrow">Смотреть все <FaArrowRight /></Link>
                    </div>
                    
                    {loading ? (
                        <div className="loading-placeholder">Загрузка объектов...</div>
                    ) : (
                        <div className="featured-grid">
                            {recentProjects.length > 0 ? (
                                recentProjects.map(project => (
                                    <Link to={`/projects/${project.id}`} key={project.id} className="project-card-link">
                                        <div className="project-card home-card">
                                            <div className="project-card-header">
                                                <img src={`http://localhost:8080${project.primaryImageUrl}`} alt={project.title} />
                                                <span className="status-badge sale">В продаже</span>
                                                <div className="project-card-price-overlay">
                                                    {project.price.toLocaleString('ru-RU')} BYN
                                                </div>
                                            </div>
                                            <div className="project-card-content">
                                                <h3 className="project-card-title">{project.title}</h3>
                                                <p className="project-card-address">{project.address}</p>
                                                <div className="mini-specs">
                                                    <span><FaHome /> {project.houseArea} м²</span>
                                                    <span><FaHandshake /> {project.status === 'FOR_SALE' ? 'Готов к сделке' : 'Строится'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="empty-placeholder-text text-dark">
                                    <p>Объекты скоро появятся. Станьте первым продавцом!</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            <section className="section-dark">
                <div className="container-wide">
                    <h2 className="section-heading">Путь к дому мечты</h2>
                    <div className="steps-container">
                        <div className="step-item">
                            <div className="step-number">01</div>
                            <h3>Выбор</h3>
                            <p>Изучите наш каталог с подробными фото, 3D-турами и честными описаниями.</p>
                        </div>
                        <div className="step-line"></div>
                        <div className="step-item">
                            <div className="step-number">02</div>
                            <h3>Заявка</h3>
                            <p>Оставьте заявку онлайн. Продавец свяжется с вами в чате платформы.</p>
                        </div>
                        <div className="step-line"></div>
                        <div className="step-item">
                            <div className="step-number">03</div>
                            <h3>Сделка</h3>
                            <p>Оформление документов, безопасная оплата и передача ключей.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section-image-text">
                <div className="container-wide content-row">
                    <div className="text-block">
                        <h2>Опыт, создающий наследие</h2>
                        <p>
                            Компания <strong>PrimeEstates</strong> была основана с одной целью: изменить восприятие рынка недвижимости. 
                            Мы объединили классический риелторский подход с современными IT-решениями.
                        </p>
                        <p>
                            Мы верим, что покупка дома — это не просто транзакция, это начало новой главы вашей жизни. 
                            Наши аналитики, юристы и агенты работают как единый механизм, чтобы эта глава началась безупречно.
                        </p>
                        <Link to="/contacts" className="cta-button secondary">Связаться с нами</Link>
                    </div>
                    <div className="image-block">
                        <div className="image-placeholder-gradient">
                            <span>PrimeEstates HQ</span>
                        </div>
                    </div>
                </div>
            </section>

            <section className="cta-section">
                <div className="cta-content">
                    <h2>Готовы найти свой идеал?</h2>
                    <p>Тысячи предложений уже ждут вас. Начните поиск прямо сейчас или разместите свой объект.</p>
                    <div className="cta-buttons-row">
                        <Link to="/projects" className="cta-button primary big-btn">Искать дом</Link>
                        <Link to="/contacts" className="cta-button secondary big-btn">Наши контакты</Link>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default HomePage;