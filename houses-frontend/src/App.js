import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import './App.css';

// Мы вынесем компонент с роутами наружу, чтобы он имел доступ к useNavigate
const AppRoutes = () => {
  const [user, setUser] = useState(null);
  // --- НОВОЕ СОСТОЯНИЕ ЗАГРУЗКИ ---
  const [isLoading, setIsLoading] = useState(true); 
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const decodedToken = jwtDecode(token);
        if (decodedToken.exp * 1000 > Date.now()) {
          setUser(decodedToken);
        } else {
          localStorage.removeItem('token');
        }
      }
    } catch (error) {
      console.error("Ошибка декодирования токена", error);
      localStorage.removeItem('token');
    } finally {
      // В любом случае (даже если ошибка) убираем загрузку
      setIsLoading(false);
    }
  }, []);

  const handleLogin = () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const decodedToken = jwtDecode(token);
        setUser(decodedToken);
      }
    } catch (error) {
      console.error("Ошибка при обработке входа", error);
      setUser(null);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    navigate('/');
  };

  // --- НОВАЯ ПРОВЕРКА НА ЗАГРУЗКУ ---
  // Пока идет проверка токена, показываем пустой экран или спиннер
  if (isLoading) {
    return <div className="loading-spinner"></div>; // или null
  }

  return (
    <Layout user={user} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<HomePage user={user} />} />
        <Route 
          path="/login" 
          element={user ? <Navigate to="/" /> : <LoginPage onLogin={handleLogin} />} 
        />
        <Route 
          path="/register" 
          element={user ? <Navigate to="/" /> : <RegisterPage onLogin={handleLogin} />} 
        />
        <Route 
          path="/profile" 
          element={user ? <ProfilePage /> : <Navigate to="/login" />}
        />
      </Routes>
    </Layout>
  );
};

// Главный компонент App теперь просто оборачивает AppRoutes в Router
const App = () => {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
};

export default App;