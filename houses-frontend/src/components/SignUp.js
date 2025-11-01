import React, { useState } from 'react';
import { signUp } from '../authService'; 

function SignUp() {
  const [formData, setFormData] = useState({
    login: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: ''
  });
  const [message, setMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const response = await signUp(formData);
      console.log('Успешная регистрация:', response.data);
      setMessage(`Регистрация прошла успешно! Ваш токен: ${response.data.token}`);
    } catch (error) {
      console.error('Ошибка регистрации:', error.response ? error.response.data : error.message);
      const errorMessage = error.response?.data?.message || 'Произошла ошибка при регистрации.';
      setMessage(`Ошибка: ${errorMessage}`);
    }
  };

  return (
    <div className="form-wrapper">
      <h2>Регистрация</h2>
      <form onSubmit={handleSubmit}>
        <input type="text" name="login" placeholder="Логин" value={formData.login} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Пароль" value={formData.password} onChange={handleChange} required />
        <input type="text" name="firstName" placeholder="Имя" value={formData.firstName} onChange={handleChange} required />
        <input type="text" name="lastName" placeholder="Фамилия" value={formData.lastName} onChange={handleChange} required />
        <input type="tel" name="phoneNumber" placeholder="Телефон (+375...)" value={formData.phoneNumber} onChange={handleChange} required />
        <button type="submit">Зарегистрироваться</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default SignUp;