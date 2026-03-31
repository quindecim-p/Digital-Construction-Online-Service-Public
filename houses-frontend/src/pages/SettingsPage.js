import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { changePassword, getSettings, updateSettings } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import ToastNotification from '../components/ToastNotification';

const SettingsPage = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  
  const [passwordData, setPasswordData] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isPassLoading, setIsPassLoading] = useState(false);
  
  const [toast, setToast] = useState({ show: false, message: '', type: '' });
  const [notifications, setNotifications] = useState({ pushEnabled: true, emailEnabled: true });
  const [isSettingsLoading, setIsSettingsLoading] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await getSettings();
        setNotifications({
            pushEnabled: res.data.pushEnabled,
            emailEnabled: res.data.emailEnabled
        });
      } catch (error) {
        console.error("Ошибка загрузки настроек", error);
      } finally {
        setIsSettingsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ text: 'Новые пароли не совпадают', type: 'error' });
      return;
    }
    
    setIsPassLoading(true);
    try {
      await changePassword({ oldPassword: passwordData.oldPassword, newPassword: passwordData.newPassword });
      setMessage({ text: 'Пароль успешно изменен! Вы будете выведены из системы.', type: 'success' });
      
      setTimeout(() => {
        logout();
        navigate('/login');
      }, 2500);
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Ошибка при смене пароля', type: 'error' });
      setIsPassLoading(false);
    }
  };

  const handleToggle = async (field) => {
    const newSettings = { ...notifications, [field]: !notifications[field] };
    setNotifications(newSettings);
    
    try {
      await updateSettings(newSettings);
      setToast({ show: true, message: 'Настройки сохранены', type: 'success' });
    } catch (error) {
      setToast({ show: true, message: 'Ошибка сохранения', type: 'error' });
      setNotifications(notifications); 
    }
  };

  return (
    <div className="container page-container">
      <ToastNotification toast={toast} onClose={() => setToast({ show: false, message: '', type: '' })} />
      
      <div className="profile-header">
        <h1>Настройки аккаунта</h1>
      </div>

      <div className="settings-grid">
        <div className="settings-card">
          <h3>Смена пароля</h3>
          <form onSubmit={handlePasswordSubmit}>
            <div className="input-group">
              <label className="input-label">Текущий пароль</label>
              <input type="password" name="oldPassword" value={passwordData.oldPassword} onChange={handlePasswordChange} className="input-field" required />
            </div>
            <div className="input-group">
              <label className="input-label">Новый пароль</label>
              <input type="password" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordChange} className="input-field" required />
            </div>
            <div className="input-group">
              <label className="input-label">Подтвердите новый пароль</label>
              <input type="password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange} className="input-field" required />
            </div>
            <div className="form-actions">
              <button type="submit" className="cta-button primary" disabled={isPassLoading}>
                {isPassLoading ? 'Сохранение...' : 'Сохранить пароль'}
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
          <p className="settings-description">Управляйте уведомлениями, которые вы получаете о статусе ваших заявок и проектов.</p>
          
          {isSettingsLoading ? (
            <p>Загрузка...</p>
          ) : (
            <>
              <div className="settings-item">
                <div>
                  <span style={{display: 'block', fontWeight: '600'}}>Уведомления на сайте</span>
                  <span style={{fontSize: '0.85rem', color: 'var(--secondary-text)'}}>Красный значок колокольчика на платформе</span>
                </div>
                <label className="switch">
                  <input 
                    type="checkbox" 
                    checked={notifications.pushEnabled} 
                    onChange={() => handleToggle('pushEnabled')} 
                  />
                  <span className="slider round"></span>
                </label>
              </div>

              <div className="settings-item">
                <div>
                  <span style={{display: 'block', fontWeight: '600'}}>Email-уведомления</span>
                  <span style={{fontSize: '0.85rem', color: 'var(--secondary-text)'}}>Отправка писем на вашу электронную почту</span>
                </div>
                <label className="switch">
                  <input 
                    type="checkbox" 
                    checked={notifications.emailEnabled} 
                    onChange={() => handleToggle('emailEnabled')} 
                  />
                  <span className="slider round"></span>
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;