import React, { useState } from 'react';
import { signIn } from '../authService';

function SignIn() {
  const [formData, setFormData] = useState({
    login: '',
    password: ''
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await signIn(formData);
      console.log('Успешный вход:', response.data);
      setMessage(`Вход выполнен успешно! Ваш токен: ${response.data.token}`);
    } catch (error) {
      console.error('Ошибка входа:', error.response ? error.response.data : error.message);
      const errorMessage = error.response?.data?.message || 'Неверный логин или пароль.';
      setMessage(`Ошибка: ${errorMessage}`);
    }
  };

  return (
    <div className="form-wrapper">
      <h2>Вход</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" name="login" placeholder="Логин" value={formData.login} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Пароль" value={formData.password} onChange={handleChange} required />
        <button type="submit">Войти</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default SignIn;