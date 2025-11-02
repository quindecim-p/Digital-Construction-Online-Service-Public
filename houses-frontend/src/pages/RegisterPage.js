import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp } from '../services/authService';

const RegisterPage = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    login: '',
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    role: 'ROLE_BUYER', // <-- Роль по умолчанию
    companyName: '',
    realtorInfo: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRoleChange = (e) => {
    setFormData({ ...formData, role: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    if (formData.password !== formData.confirmPassword) {
      setMessage({ text: 'Пароли не совпадают!', type: 'error' });
      return;
    }
    
    setIsLoading(true);

    try {
      const response = await signUp(formData);
      localStorage.setItem('token', response.data.token);
      onLogin();
      setMessage({ text: 'Регистрация прошла успешно!', type: 'success' });
      setTimeout(() => navigate('/'), 1500);
    } catch (error) {
      let errorMessage = 'Произошла неизвестная ошибка';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      setMessage({ text: errorMessage, type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-wrapper">
        <h2 className="auth-title">Создать аккаунт</h2>
        <p className="auth-subtitle">Присоединяйтесь к платформе PrimeEstates</p>
        
        <form onSubmit={handleSubmit}>
          <div className="role-selector">
            <label className={formData.role === 'ROLE_BUYER' ? 'active' : ''}>
              <input type="radio" value="ROLE_BUYER" checked={formData.role === 'ROLE_BUYER'} onChange={handleRoleChange} />
              Я Покупатель
            </label>
            <label className={formData.role === 'ROLE_SELLER' ? 'active' : ''}>
              <input type="radio" value="ROLE_SELLER" checked={formData.role === 'ROLE_SELLER'} onChange={handleRoleChange} />
              Я Риелтор
            </label>
          </div>

          <div className="input-group">
              <label className="input-label">Логин *</label>
              <input type="text" name="login" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
              <label className="input-label">Email *</label>
              <input type="email" name="email" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
              <label className="input-label">Пароль *</label>
              <input type="password" name="password" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
              <label className="input-label">Повторите пароль *</label>
              <input type="password" name="confirmPassword" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
              <label className="input-label">Имя *</label>
              <input type="text" name="firstName" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
              <label className="input-label">Фамилия *</label>
              <input type="text" name="lastName" required className="input-field" onChange={handleChange} />
          </div>
          <div className="input-group">
              <label className="input-label">Телефон *</label>
              <input type="tel" name="phoneNumber" required className="input-field" placeholder="+375XXXXXXXXX" onChange={handleChange} />
          </div>

          {/* --- НОВЫЙ БЛОК, КОТОРЫЙ ПОЯВЛЯЕТСЯ ДЛЯ РИЕЛТОРА --- */}
          {formData.role === 'ROLE_SELLER' && (
            <>
              <div className="input-group">
                <label className="input-label">Название компании *</label>
                <input type="text" name="companyName" required className="input-field" onChange={handleChange} />
              </div>
              <div className="input-group">
                <label className="input-label">Информация о себе/компании</label>
                <textarea name="realtorInfo" className="input-field" rows="3" onChange={handleChange}></textarea>
              </div>
            </>
          )}

          <button type="submit" className="submit-button" disabled={isLoading}>
            {isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="switch-form-text">
          Уже есть аккаунт?
          <Link to="/login" className="switch-form-link">Войти</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;