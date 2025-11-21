import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const { currentUser } = useAuth();

  return (
    <>
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">PrimeEstates</h1>
          <p className="hero-subtitle">
            Элитная недвижимость и строительство <br /> через призму цифровых технологий.
          </p>
          <div className="cta-buttons">
            {currentUser ? (
              <Link to="/projects" className="cta-button primary">Перейти в каталог</Link>
            ) : (
              <>
                <Link to="/projects" className="cta-button primary">Найти дом</Link>
                <Link to="/register" className="cta-button secondary">Стать партнером</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="feature-card">
          <h3 className="feature-title">Безупречный выбор</h3>
          <p className="feature-description">
            Эксклюзивная база проверенных проектов от лучших застройщиков.
          </p>
        </div>
        <div className="feature-card">
          <h3 className="feature-title">Прозрачный процесс</h3>
          <p className="feature-description">
            Отслеживайте каждый этап строительства онлайн в вашем личном кабинете.
          </p>
        </div>
        <div className="feature-card">
          <h3 className="feature-title">Полный контроль</h3>
          <p className="feature-description">
            Цифровые документы, онлайн-подписание и безопасные сделки.
          </p>
        </div>
      </section>
    </>
  );
};

export default HomePage;