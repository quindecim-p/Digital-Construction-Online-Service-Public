import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signUp, verifyEmail } from '../services/authService';
import ToastNotification from '../components/ToastNotification';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState({
        login: '',
        password: '',
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        role: 'ROLE_BUYER',
        companyName: '',
        realtorInfo: ''
    });
    const [confirmPassword, setConfirmPassword] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    
    const [isLoading, setIsLoading] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: '' });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.password !== confirmPassword) {
            setToast({ show: true, message: 'Пароли не совпадают!', type: 'error' });
            return;
        }

        setIsLoading(true);
        try {
            await signUp(formData);
            setStep(2);
            setToast({ show: true, message: `Код отправлен на ${formData.email}`, type: 'success' });
        } catch (error) {
            console.error("Ошибка регистрации:", error);
            const msg = error.response?.data?.message || 'Ошибка регистрации';
            setToast({ show: true, message: msg, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifySubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const response = await verifyEmail({ 
                email: formData.email, 
                code: verificationCode 
            });
            
            const token = response.data?.token;

            if (token) {
                await login(token); 
                
                setToast({ show: true, message: 'Успешный вход!', type: 'success' });
                navigate('/');
            } else {
                throw new Error("Токен не пришел от сервера");
            }

        } catch (error) {
            console.error("Ошибка подтверждения:", error);
            const msg = error.response?.data?.message || 'Неверный код';
            setToast({ show: true, message: msg, type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="auth-container page-container">
            <ToastNotification toast={toast} onClose={() => setToast({ ...toast, show: false })} />
            
            <div className="auth-form-wrapper">
                <h2 className="auth-title">
                    {step === 1 ? 'Регистрация' : 'Подтверждение'}
                </h2>
                <p className="auth-subtitle">
                    {step === 1 
                        ? 'Создайте аккаунт, чтобы получить доступ ко всем возможностям.' 
                        : `Введите 6-значный код из письма, которое придет на указанную Вами почту.`
                    }
                </p>

                {step === 1 ? (
                    <form onSubmit={handleRegisterSubmit}>
                        <div className="role-selector">
                            <label className={formData.role === 'ROLE_BUYER' ? 'active' : ''}>
                                <input type="radio" name="role" value="ROLE_BUYER" checked={formData.role === 'ROLE_BUYER'} onChange={handleChange} />
                                Покупатель
                            </label>
                            <label className={formData.role === 'ROLE_SELLER' ? 'active' : ''}>
                                <input type="radio" name="role" value="ROLE_SELLER" checked={formData.role === 'ROLE_SELLER'} onChange={handleChange} />
                                Подрядчик
                            </label>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Логин</label>
                            <input type="text" name="login" value={formData.login} onChange={handleChange} className="input-field" required />
                        </div>
                        
                        <div className="input-group-row">
                            <div className="input-group">
                                <label className="input-label">Имя</label>
                                <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} className="input-field" required />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Фамилия</label>
                                <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} className="input-field" required />
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Email</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} className="input-field" required />
                        </div>

                        <div className="input-group">
                            <label className="input-label">Телефон</label>
                            <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} className="input-field" required />
                        </div>

                        <div className="input-group">
                            <label className="input-label">Пароль</label>
                            <input type="password" name="password" value={formData.password} onChange={handleChange} className="input-field" required />
                        </div>

                        <div className="input-group">
                            <label className="input-label">Повторите пароль</label>
                            <input 
                                type="password" 
                                value={confirmPassword} 
                                onChange={(e) => setConfirmPassword(e.target.value)} 
                                className="input-field" 
                                required 
                            />
                        </div>

                        {formData.role === 'ROLE_SELLER' && (
                            <>
                                <div className="input-group">
                                    <label className="input-label">Название компании</label>
                                    <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="input-field" required />
                                </div>
                                <div className="input-group">
                                    <label className="input-label">О себе (необязательно)</label>
                                    <textarea name="realtorInfo" value={formData.realtorInfo} onChange={handleChange} className="input-field" rows="3"></textarea>
                                </div>
                            </>
                        )}

                        <button type="submit" className="submit-button" disabled={isLoading}>
                            {isLoading ? 'Отправка...' : 'Далее'}
                        </button>

                        <p className="switch-form-text">
                            Уже есть аккаунт? <Link to="/login" className="switch-form-link">Войти</Link>
                        </p>
                    </form>
                ) : (
                    <form onSubmit={handleVerifySubmit}>
                        <div className="input-group" style={{textAlign: 'center'}}>
                            <label className="input-label" style={{marginBottom: '1rem'}}>Код подтверждения</label>
                            <input 
                                type="text" 
                                value={verificationCode} 
                                onChange={(e) => setVerificationCode(e.target.value)} 
                                className="input-field" 
                                placeholder="123456"
                                maxLength="6"
                                required 
                                style={{ 
                                    textAlign: 'center', 
                                    letterSpacing: '5px', 
                                    fontSize: '1.5rem', 
                                    maxWidth: '200px',
                                    margin: '0 auto'
                                }}
                            />
                        </div>

                        <button type="submit" className="submit-button" disabled={isLoading}>
                            {isLoading ? 'Проверка...' : 'Подтвердить'}
                        </button>

                        <button 
                            type="button" 
                            className="cta-button secondary" 
                            style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }} 
                            onClick={() => setStep(1)}
                        >
                            Назад
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default RegisterPage;