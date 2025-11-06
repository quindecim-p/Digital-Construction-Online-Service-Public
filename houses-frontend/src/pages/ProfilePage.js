import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProfile, updateProfile } from '../services/apiService';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });

  const fetchProfile = async () => {
    try {
      const response = await getProfile();
      setProfile(response.data);
    } catch (error) {
      console.error("Ошибка при загрузке профиля:", error);
      setMessage({ text: 'Не удалось загрузить данные профиля', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ text: '', type: '' });
    try {
      const response = await updateProfile(profile);
      setProfile(response.data);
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
    fetchProfile();
  };

  if (isLoading && !profile) {
    return <div className="container"><h2>Загрузка профиля...</h2></div>;
  }

  if (!profile) {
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
            <input type="text" value={profile.login} className="input-field" disabled />
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input type="email" name="email" value={profile.email} className="input-field" disabled={!isEditing} onChange={handleChange} />
          </div>
          <div className="input-group-row">
            <div className="input-group">
              <label className="input-label">Имя</label>
              <input type="text" name="firstName" value={profile.firstName} className="input-field" disabled={!isEditing} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label className="input-label">Фамилия</label>
              <input type="text" name="lastName" value={profile.lastName} className="input-field" disabled={!isEditing} onChange={handleChange} />
            </div>
          </div>
          <div className="input-group">
            <label className="input-label">Телефон</label>
            <input type="tel" name="phoneNumber" value={profile.phoneNumber} className="input-field" disabled={!isEditing} onChange={handleChange} />
          </div>
        </div>

        {profile.role === 'ROLE_SELLER' && (
          <div className="form-section">
            <h3>Информация о риелторе</h3>
            <div className="input-group">
              <label className="input-label">Название компании</label>
              <input type="text" name="companyName" value={profile.companyName || ''} className="input-field" disabled={!isEditing} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label className="input-label">О себе/компании</label>
              <textarea name="realtorInfo" value={profile.realtorInfo || ''} className="input-field" disabled={!isEditing} rows="4" onChange={handleChange}></textarea>
            </div>
          </div>
        )}

        {isEditing && (
          <div className="form-actions">
            <button type="button" className="cta-button secondary" onClick={handleCancel} disabled={isLoading}>
              Отмена
            </button>
            <button type="submit" className="cta-button primary" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : 'Сохранить изменения'}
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