import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { FaUser, FaSignOutAlt, FaCog, FaBell, FaExclamationTriangle } from 'react-icons/fa';

const ProfileDropdown = ({ onLogout }) => {
  const { currentUser } = useAuth();
  const { unreadCount } = useNotifications();

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!currentUser) {
    return null;
  }

  const userInitial = currentUser.login ? currentUser.login.charAt(0).toUpperCase() : '?';

  const getRoleName = (role) => {
      switch (role) {
          case 'ROLE_ADMIN': return 'Администратор';
          case 'ROLE_SELLER': return 'Подрядчик';
          case 'ROLE_BUYER': return 'Покупатель';
          default: return role;
      }
  };
  
  return (
    <div className="profile-dropdown" ref={dropdownRef}>
      <button className="profile-avatar-button" onClick={() => setIsOpen(!isOpen)}>
        {userInitial}
        {unreadCount > 0 && <span className="notification-badge-avatar"></span>}
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          <div className="dropdown-header">
            <div className="dropdown-avatar">{userInitial}</div>
            <div className="dropdown-user-info">
              <span className="dropdown-username">{currentUser.login}</span>
              <span className="dropdown-role">{getRoleName(currentUser.role)}</span>
            </div>
          </div>
          
          <div className="dropdown-divider"></div>
          
          <Link to="/profile" className="dropdown-item" onClick={() => setIsOpen(false)}>
            <FaUser style={{ marginRight: '10px' }} /> Профиль
          </Link>

          <Link 
            to="/notifications" 
            className="dropdown-item" 
            onClick={() => setIsOpen(false)} 
            style={{ display: 'flex', alignItems: 'center' }} 
          >
            <span style={{ display: 'flex', alignItems: 'center' }}>
                <FaBell style={{ marginRight: '10px' }} /> 
                Уведомления
            </span>
            {unreadCount > 0 && <span className="notification-badge-menu">{unreadCount}</span>}
          </Link>

          <Link to="/settings" className="dropdown-item" onClick={() => setIsOpen(false)}>
            <FaCog style={{ marginRight: '10px' }} /> Настройки
          </Link>
          
          <Link to="/report-problem" className="dropdown-item" onClick={() => setIsOpen(false)}>
              <FaExclamationTriangle style={{ marginRight: '10px' }} /> Сообщить о проблеме
          </Link>
          
          <div className="dropdown-divider"></div>
          
          <button onClick={onLogout} className="dropdown-item dropdown-item-logout">
            <FaSignOutAlt style={{ marginRight: '10px' }} /> Выйти
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileDropdown;