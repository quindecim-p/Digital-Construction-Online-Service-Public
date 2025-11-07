import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { forgotPassword } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const ForgotPasswordPage = () => {
  const { currentUser } = useAuth();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await forgotPassword(email);
      setMessage({ text: `Письмо для сброса пароля отправлено на ${email}`, type: 'success' });
      setIsSubmitted(true);
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Ошибка при отправке письма';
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
        <h2 className="auth-title">Восстановление пароля</h2>
        
        {isSubmitted ? (
          <p className="auth-subtitle">{message.text}</p>
        ) : (
          <>
            <p className="auth-subtitle">Введите ваш email, и мы отправим ссылку для сброса пароля</p>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Email *</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" required />
              </div>
              <button type="submit" className="submit-button" disabled={isLoading}>
                {isLoading ? 'Отправка...' : 'Отправить'}
              </button>
            </form>
          </>
        )}

        {message.text && !isSubmitted && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="switch-form-text">
          Вспомнили пароль?
          <Link to="/login" className="switch-form-link">Войти</Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;