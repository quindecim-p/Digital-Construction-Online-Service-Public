import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProfileDropdown = ({ onLogout }) => {
  const { currentUser } = useAuth();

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
              <span className="dropdown-username">{currentUser.login}</span>
              <span className="dropdown-role">{currentUser.role.replace('ROLE_', '')}</span>
            </div>
          </div>
          <div className="dropdown-divider"></div>
          <Link to="/profile" className="dropdown-item" onClick={() => setIsOpen(false)}>
            Профиль
          </Link>
          <Link to="/settings" className="dropdown-item" onClick={() => setIsOpen(false)}>
            Настройки
          </Link>
          <Link to="/report-problem" className="dropdown-item" onClick={() => setIsOpen(false)}>
              Сообщить о проблеме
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