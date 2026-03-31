import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { updateProfile } from '../services/apiService';
import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { currentUser, isLoading: isAuthLoading, updateCurrentUser } = useAuth();

  const [formData, setFormData] = useState(null); 
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    if (currentUser) {
      setFormData(currentUser);
    }
  }, [currentUser]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const response = await updateProfile(formData);
      updateCurrentUser(response.data); 
      
      setMessage({ text: 'Профиль успешно обновлен!', type: 'success' });
      setIsEditing(false);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Ошибка при обновлении профиля';
      setMessage({ text: errorMessage, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = () => {
    setMessage({ text: '', type: '' });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setMessage({ text: '', type: '' });
    setIsEditing(false);
    setFormData(currentUser); 
  };

  if (isAuthLoading) {
    return <div className="container"><h2>Загрузка профиля...</h2></div>;
  }

  if (!formData) {
    return <div className="container"><h2>Не удалось загрузить профиль</h2></div>;
  }

  return (
    <div className="container page-container">
      <div className="profile-header">
        <h1>Личный кабинет</h1>
        {!isEditing && (
          <button className="cta-button primary" onClick={handleEditClick}>
            Редактировать
          </button>
        )}
      </div>

      <form onSubmit={handleSave} className="profile-form">
        <div className="form-section">
          <h3>Основная информация</h3>
          <div className="input-group">
            <label className="input-label">Логин</label>
            <input type="text" value={formData.login} className="input-field" disabled />
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input type="email" name="email" value={formData.email} className="input-field" disabled={!isEditing} onChange={handleChange} />
          </div>
          <div className="input-group-row">
            <div className="input-group">
              <label className="input-label">Имя</label>
              <input type="text" name="firstName" value={formData.firstName} className="input-field" disabled={!isEditing} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label className="input-label">Фамилия</label>
              <input type="text" name="lastName" value={formData.lastName} className="input-field" disabled={!isEditing} onChange={handleChange} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Телефон</label>
            <input type="tel" name="phoneNumber" value={formData.phoneNumber} className="input-field" disabled={!isEditing} onChange={handleChange} />
          </div>
        </div>

        {formData.role === 'ROLE_SELLER' && (
          <div className="form-section">
            <h3>Информация о подрядчике</h3>
            <div className="input-group">
              <label className="input-label">Название компании</label>
              <input type="text" name="companyName" value={formData.companyName || ''} className="input-field" disabled={!isEditing} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label className="input-label">О себе/компании</label>
              <textarea name="realtorInfo" value={formData.realtorInfo || ''} className="input-field" disabled={!isEditing} rows="4" onChange={handleChange}></textarea>
            </div>
          </div>
        )}

        {isEditing && (
          <div className="form-actions">
            <button type="submit" className="cta-button primary" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
            </button>
            <button type="button" className="cta-button secondary" onClick={handleCancel} disabled={isLoading}>
              Отмена
            </button>
          </div>
        )}
      </form>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <div className="danger-zone">
        <h3>Зона опасности</h3>
        <div className="danger-zone-item">
          <div>
            <h4>Сменить пароль</h4>
            <p>Рекомендуется периодически обновлять пароль для повышения безопасности.</p>
          </div>
          <Link to="/settings" className="cta-button secondary">Сменить</Link>
        </div>
        <div className="danger-zone-item">
          <div>
            <h4>Удалить аккаунт</h4>
            <p>Это действие невозможно отменить. Все ваши данные будут безвозвратно удалены.</p>
          </div>
          <button className="cta-button danger" disabled>Удалить</button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;