import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const ProfileDropdown = ({ user, onLogout }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null); // Ref для отслеживания кликов вне меню

  // Эта функция будет закрывать меню, если клик произошел вне его области
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    // Добавляем слушатель, когда меню открыто
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    // Убираем слушатель при размонтировании компонента или когда меню закрыто
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Получаем первую букву логина для иконки-аватара
  const userInitial = user?.sub ? user.sub.charAt(0).toUpperCase() : '?';

  return (
    <div className="profile-dropdown" ref={dropdownRef}>
      <button className="profile-avatar-button" onClick={() => setIsOpen(!isOpen)}>
        {userInitial}
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          <div className="dropdown-header">
            <div className="dropdown-avatar">{userInitial}</div>
            <div className="dropdown-user-info">
              <span className="dropdown-username">{user.sub}</span>
              <span className="dropdown-role">{user.role.replace('ROLE_', '')}</span>
            </div>
          </div>
          <div className="dropdown-divider"></div>
          <Link to="/profile" className="dropdown-item" onClick={() => setIsOpen(false)}>
            Профиль
          </Link>
          <Link to="/settings" className="dropdown-item" onClick={() => setIsOpen(false)}>
            Настройки
          </Link>
          <div className="dropdown-divider"></div>
          <button onClick={onLogout} className="dropdown-item dropdown-item-logout">
            Выйти
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;