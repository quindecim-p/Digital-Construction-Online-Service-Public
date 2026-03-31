import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import ProfileDropdown from './ProfileDropdown';
import { useAuth } from '../context/AuthContext';

const AppNavLink = ({ to, children }) => (
  <NavLink to={to} className="nav-link">
    {children}
  </NavLink>
);

const Header = ({ onLogout }) => {
  const { currentUser } = useAuth();

  return (
    <header className="main-header">
      <nav className="main-nav">
        <Link to="/" className="logo">
          PrimeEstates
        </Link>
        <div className="nav-links">
          {currentUser ? (
            <>
              <AppNavLink to="/projects">Каталог</AppNavLink>
              <AppNavLink to="/map">Карта</AppNavLink>

              {currentUser.role === 'ROLE_BUYER' && (
                <>
                  <AppNavLink to="/my-applications">Заявки</AppNavLink>
                  <AppNavLink to="/chats">Сделки</AppNavLink>
                  <AppNavLink to="/favorites">Избранное</AppNavLink>
                  <AppNavLink to="/build-request/new" className="dropdown-item">Заказать постройку</AppNavLink>
                </>
              )}

              {currentUser.role === 'ROLE_SELLER' && (
                <>
                  <AppNavLink to="/seller/projects">Мои объекты</AppNavLink>
                  <AppNavLink to="/seller/applications">Мои заявки</AppNavLink>
                  <AppNavLink to="/seller/market" className="dropdown-item">Биржа заявок</AppNavLink>
                  <AppNavLink to="/chats">Сделки</AppNavLink>
                  <AppNavLink to="/seller/stats">Статистика</AppNavLink>
                  
                </>
              )}

              {currentUser.role === 'ROLE_ADMIN' && (
                <>
                  <AppNavLink to="/admin/users">Пользователи</AppNavLink>
                  <AppNavLink to="/admin/moderation">Модерация</AppNavLink>
                  <AppNavLink to="/admin/stats">Статистика</AppNavLink>
                  <AppNavLink to="/admin/reports">Сообщения</AppNavLink>
                </>
              )}

              <AppNavLink to="/contacts">Контакты</AppNavLink>
              <AppNavLink to="/faq">FAQ</AppNavLink>

              {currentUser.role === 'ROLE_SELLER' && (
                <>
                  <Link to="/seller/projects/new" className="nav-button">Добавить объект</Link>
                </>
              )}

              
              <ProfileDropdown onLogout={onLogout} />

            </>
          ) : (
            <>
              <AppNavLink to="/projects">Каталог</AppNavLink>
              <AppNavLink to="/map">Карта</AppNavLink>
              <AppNavLink to="/contacts">Контакты</AppNavLink>
              <AppNavLink to="/faq">FAQ</AppNavLink>
              <AppNavLink to="/login">Вход</AppNavLink>
              <Link to="/register" className="nav-button">
                Регистрация
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;