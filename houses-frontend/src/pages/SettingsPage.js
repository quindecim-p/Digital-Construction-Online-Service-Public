import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ text: 'Новые пароли не совпадают', type: 'error' });
      return;
    }
    
    setIsLoading(true);
    try {
      await changePassword({
        oldPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword
      });
      setMessage({ text: 'Пароль успешно изменен! Вы будете выведены из системы.', type: 'success' });
      
      setTimeout(() => {
        logout();
        navigate('/login');
      }, 2500);

    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Ошибка при смене пароля';
      setMessage({ text: errorMessage, type: 'error' });
      setIsLoading(false);
    }
  };

  return (
    <div className="container page-container">
      <div className="profile-header">
        <h1>Настройки аккаунта</h1>
      </div>

      <div className="settings-grid">
        <div className="settings-card">
          <h3>Смена пароля</h3>
          <form onSubmit={handlePasswordSubmit}>
            <div className="input-group">
              <label className="input-label">Текущий пароль</label>
              <input type="password" name="oldPassword" value={passwordData.oldPassword} onChange={handleChange} className="input-field" required />
            </div>
            <div className="input-group">
              <label className="input-label">Новый пароль</label>
              <input type="password" name="newPassword" value={passwordData.newPassword} onChange={handleChange} className="input-field" required />
            </div>
            <div className="input-group">
              <label className="input-label">Подтвердите новый пароль</label>
              <input type="password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handleChange} className="input-field" required />
            </div>
            <div className="form-actions">
              <button type="submit" className="cta-button primary" disabled={isLoading}>
                {isLoading ? 'Сохранение...' : 'Сохранить пароль'}
              </button>
            </div>
          </form>
          {message.text && (
            <div className={`message ${message.type}`} style={{marginTop: '1rem'}}>
              {message.text}
            </div>
          )}
        </div>

        <div className="settings-card">
          <h3>Уведомления</h3>
          <p className="settings-description">Управляйте уведомлениями, которые вы получаете.</p>
          <div className="settings-item">
            <span>Email-уведомления о статусе проектов</span>
            <label className="switch">
              <input type="checkbox" defaultChecked />
              <span className="slider round"></span>
            </label>
          </div>
          <div className="settings-item">
            <span>Push-уведомления</span>
            <label className="switch">
              <input type="checkbox" />
              <span className="slider round"></span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;