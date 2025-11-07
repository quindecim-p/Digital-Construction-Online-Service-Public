import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Navigate } from 'react-router-dom';
import { resetPassword } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const ResetPasswordPage = () => {
  const { currentUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(null);
  const [formData, setFormData] = useState({ newPassword: '', confirmPassword: '' });
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const tokenFromUrl = searchParams.get('token');
    if (tokenFromUrl) {
      setToken(tokenFromUrl);
    } else {
      setMessage({ text: 'Токен для сброса пароля не найден', type: 'error' });
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
        setMessage({ text: 'Пароли не совпадают', type: 'error'});
        return;
    }
    setIsLoading(true);
    try {
        await resetPassword({ token, newPassword: formData.newPassword });
        setMessage({ text: 'Пароль успешно изменен! Вы будете перенаправлены на страницу входа', type: 'success'});
        setTimeout(() => navigate('/login'), 3000);
    } catch (error) {
        const errorMessage = error.response?.data?.message || 'Ошибка при смене пароля';
        setMessage({ text: errorMessage, type: 'error' });
    } finally {
        setIsLoading(false);
    }
  };

  if (currentUser) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <div className="auth-container">
      <div className="auth-form-wrapper">
        <h2 className="auth-title">Создание нового пароля</h2>
        
        {token ? (
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Новый пароль *</label>
              <input type="password" name="newPassword" onChange={handleChange} className="input-field" required />
            </div>
            <div className="input-group">
              <label className="input-label">Подтвердите пароль *</label>
              <input type="password" name="confirmPassword" onChange={handleChange} className="input-field" required />
            </div>
            <button type="submit" className="submit-button" disabled={isLoading}>
              {isLoading ? 'Сохранение...' : 'Сохранить пароль'}
            </button>
          </form>
        ) : null}

        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;