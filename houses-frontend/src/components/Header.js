import React from 'react';
import { Link, NavLink } from 'react-router-dom';

const AppNavLink = ({ to, children }) => (
  <NavLink to={to} className="nav-link">
    {children}
  </NavLink>
);

const Header = ({ user, onLogout }) => {
  return (
    <header className="main-header">
      <nav className="main-nav">
        <Link to="/" className="logo">
          PrimeEstates
        </Link>
        <div className="nav-links">
          {/* ... вся логика навигации остается здесь ... */}
          {user ? (
            <>
              <AppNavLink to="/catalog">Каталог</AppNavLink>
              {user.role === 'ROLE_BUYER' && <AppNavLink to="/my-projects">Мои объекты</AppNavLink>}
              {user.role === 'ROLE_SELLER' && <AppNavLink to="/seller/dashboard">Мои проекты</AppNavLink>}
              {user.role === 'ROLE_ADMIN' && <AppNavLink to="/admin/dashboard">Панель управления</AppNavLink>}
              <AppNavLink to="/profile">{user.sub}</AppNavLink>
              <button onClick={onLogout} className="nav-button logout">Выйти</button>
            </>
          ) : (
            <>
              <AppNavLink to="/login">Вход</AppNavLink>
              <Link to="/register" className="nav-button">Регистрация</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;