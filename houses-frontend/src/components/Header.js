import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import ProfileDropdown from './ProfileDropdown'; // <-- ИМПОРТИРУЕМ НОВЫЙ КОМПОНЕНТ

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
          {user ? (
            <>
              {/* --- МЕНЮ ПОКУПАТЕЛЯ --- */}
              {user.role === 'ROLE_BUYER' && (
                <>
                  <AppNavLink to="/catalog">Каталог</AppNavLink>
                  <AppNavLink to="/my-projects">Мои объекты</AppNavLink>
                  <AppNavLink to="/favorites">Избранное</AppNavLink>
                </>
              )}

              {/* --- МЕНЮ РИЕЛТОРА --- */}
              {user.role === 'ROLE_SELLER' && (
                <>
                  <AppNavLink to="/seller/projects">Проекты</AppNavLink>
                  <AppNavLink to="/seller/applications">Заявки</AppNavLink>
                  <AppNavLink to="/seller/stats">Статистика</AppNavLink>
                </>
              )}

              {/* --- МЕНЮ АДМИНИСТРАТОРА --- */}
              {user.role === 'ROLE_ADMIN' && (
                <>
                  <AppNavLink to="/admin/users">Пользователи</AppNavLink>
                  <AppNavLink to="/admin/moderation">Модерация</AppNavLink>
                  <AppNavLink to="/admin/stats">Статистика</AppNavLink>
                  <AppNavLink to="/admin/reports">Отчеты</AppNavLink>
                </>
              )}
              
              {/* --- ИЗМЕНЕНИЕ: Заменяем текстовые ссылки на компонент --- */}
              <ProfileDropdown user={user} onLogout={onLogout} />

            </>
          ) : (
            <>
              {/* Меню для гостей */}
              <AppNavLink to="/catalog">Каталог</AppNavLink>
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