import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCatalogProjects } from '../services/apiService';
import { 
    FaHome, FaHammer, FaHandshake, FaShieldAlt, FaCogs, 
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
                        Строим будущее <span className="text-gold">прозрачно</span>
                    </h1>
                    <p className="hero-subtitle">
                        PrimeEstates - это единая цифровая платформа для покупки готовой недвижимости и управления индивидуальным строительством. Полный контроль от первой заявки до акта приемки.
                    </p>
                    <div className="hero-actions">
                        <Link to="/build-request/new" className="cta-button primary big-btn">
                            Заказать проект
                        </Link>
                        <Link to="/projects" className="cta-button secondary big-btn">
                            Каталог объектов
                        </Link>
                    </div>
                </div>
            </section>

            <section className="stats-banner">
                <div className="container-wide stats-wrapper">
                    <div className="stat-item">
                        <span className="stat-number">100%</span>
                        <span className="stat-label">Прозрачность смет</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">24/7</span>
                        <span className="stat-label">Связь с подрядчиком</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-number">1.2k</span>
                        <span className="stat-label">Успешных проектов</span>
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
                            <FaHammer className="benefit-icon" />
                            <h3>Индивидуальное строительство</h3>
                            <p>Не нашли дом мечты? Загрузите свой референс, укажите бюджет, и наши подрядчики разработают проект специально для вас.</p>
                        </div>
                        <div className="benefit-card">
                            <FaChartLine className="benefit-icon" />
                            <h3>Календарное планирование</h3>
                            <p>Следите за ходом стройки в реальном времени. Наглядная диаграмма Ганта покажет текущий этап и сроки завершения работ.</p>
                        </div>
                        <div className="benefit-card">
                            <FaCogs className="benefit-icon" />
                            <h3>Детальные сметы</h3>
                            <p>Никаких скрытых платежей. Вся стоимость разбита по этапам с учетом материалов и услуг. Вы знаете, за что платите.</p>
                        </div>
                        <div className="benefit-card">
                            <FaShieldAlt className="benefit-icon" />
                            <h3>Цифровой документооборот</h3>
                            <p>Договоры подряда, сметы и акты сдачи-приемки генерируются автоматически внутри системы на основе реальных данных.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section-light">
                <div className="container-wide">
                    <div className="section-header-row">
                        <h2 className="section-heading text-dark">Готовые объекты в продаже</h2>
                        <Link to="/projects" className="link-arrow">Смотреть весь каталог <FaArrowRight /></Link>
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
                                                <img 
                                                    src={project.primaryImageUrl 
                                                        ? `http://localhost:8080${project.primaryImageUrl}` 
                                                        : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80'
                                                    } 
                                                    alt={project.title} 
                                                />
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
                                    <p>Объекты скоро появятся. Вы можете стать первым!</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </section>

            <section className="section-dark">
                <div className="container-wide">
                    <h2 className="section-heading">Путь к вашему новому дому</h2>
                    <div className="steps-container">
                        <div className="step-item">
                            <div className="step-number">01</div>
                            <h3>Заявка</h3>
                            <p>Оставьте заявку на постройку с указанием желаемых параметров и бюджета, либо выберите готовый проект.</p>
                        </div>
                        <div className="step-line"></div>
                        <div className="step-item">
                            <div className="step-number">02</div>
                            <h3>Планирование</h3>
                            <p>Подрядчик подготовит смету и календарный график. Обсудите все детали в защищенном чате сделки.</p>
                        </div>
                        <div className="step-line"></div>
                        <div className="step-item">
                            <div className="step-number">03</div>
                            <h3>Реализация</h3>
                            <p>Контролируйте стройку онлайн и подписывайте автоматически сгенерированные акты выполненных работ.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="section-image-text">
                <div className="container-wide content-row">
                    <div className="text-block">
                        <h2>Опыт, создающий наследие</h2>
                        <p>
                            Компания <strong>PrimeEstates</strong> была основана с целью объединить строительный бизнес и современные IT-решения. Мы перевели сложный процесс постройки дома в удобный цифровой формат.
                        </p>
                        <p>
                            Мы верим, что строительство не должно быть стрессом. Благодаря нашей CRM-системе, вы получаете полную прозрачность: от закупки каждого мешка цемента до подписания финального договора подряда.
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
                    <h2>Готовы начать строительство?</h2>
                    <p>Опишите дом своей мечты, и наши застройщики предложат лучшие условия реализации.</p>
                    <div className="cta-buttons-row">
                        <Link to="/build-request/new" className="cta-button primary big-btn">Оставить заявку</Link>
                        <Link to="/projects" className="cta-button secondary big-btn">Смотреть готовые</Link>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default HomePage;