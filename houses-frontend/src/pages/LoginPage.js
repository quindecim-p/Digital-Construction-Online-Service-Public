import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signIn } from '../services/authService';

const LoginPage = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    login: '',
    password: ''
  });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setIsLoading(true);

    try {
      const response = await signIn(formData);
      localStorage.setItem('token', response.data.token);
      onLogin();
      setMessage({ text: 'Вход выполнен успешно!', type: 'success' });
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
    // ИСПРАВЛЕНИЕ: Добавляем недостающий контейнер для центрирования
    <div className="auth-container">
      <div className="auth-form-wrapper">
        <h2 className="auth-title">Вход в PrimeEstates</h2>
        <p className="auth-subtitle">Добро пожаловать обратно</p>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Логин *</label>
            <input
              type="text" name="login" required
              className="input-field"
              value={formData.login} onChange={handleChange}
            />
          </div>

          <div className="input-group">
            <label className="input-label">Пароль *</label>
            <input
              type="password" name="password" required
              className="input-field"
              value={formData.password} onChange={handleChange}
            />
          </div>

          <button type="submit" className="submit-button" disabled={isLoading}>
              {isLoading ? 'Вход...' : 'Войти'}
          </button>

          <div className="forgot-password-link">
              <Link to="/forgot-password">Забыли пароль?</Link>
          </div>
        </form>

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="switch-form-text">
          Еще нет аккаунта?
          <Link to="/register" className="switch-form-link">Зарегистрироваться</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;