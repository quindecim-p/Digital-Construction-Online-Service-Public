import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

// Layout & Common Pages
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import CatalogPage from './pages/CatalogPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

// Buyer Pages
import MyProjectsPage from './pages/buyer/MyProjectsPage';
import FavoritesPage from './pages/buyer/FavoritesPage';

// Seller Pages
import SellerProjectsPage from './pages/seller/SellerProjectsPage';
import SellerApplicationsPage from './pages/seller/SellerApplicationsPage';
import SellerStatsPage from './pages/seller/SellerStatsPage';

// Admin Pages
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminStatsPage from './pages/admin/AdminStatsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminModerationPage from './pages/admin/AdminModerationPage';

import './App.css';

const AppRoutes = () => {
  const [user, setUser] = useState(null);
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

  if (isLoading) {
    return <div className="loading-spinner"></div>;
  }

  return (
    <Layout user={user} onLogout={handleLogout}>
      <Routes>
        {/* --- Публичные роуты --- */}
        <Route path="/" element={<HomePage user={user} />} />
        <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage onLogin={handleLogin} />} />
        <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage onLogin={handleLogin} />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* --- Общие защищенные роуты --- */}
        <Route path="/profile" element={<ProtectedRoute user={user} allowedRoles={['ROLE_BUYER', 'ROLE_SELLER', 'ROLE_ADMIN']}><ProfilePage /></ProtectedRoute>} />

        <Route path="/settings" element={user ? <SettingsPage /> : <Navigate to="/login" />}/>

        {/* --- Роуты Покупателя --- */}
        <Route path="/my-projects" element={<ProtectedRoute user={user} allowedRoles={['ROLE_BUYER']}><MyProjectsPage /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute user={user} allowedRoles={['ROLE_BUYER']}><FavoritesPage /></ProtectedRoute>} />

        {/* --- Роуты Риелтора --- */}
        <Route path="/seller/projects" element={<ProtectedRoute user={user} allowedRoles={['ROLE_SELLER']}><SellerProjectsPage /></ProtectedRoute>} />
        <Route path="/seller/applications" element={<ProtectedRoute user={user} allowedRoles={['ROLE_SELLER']}><SellerApplicationsPage /></ProtectedRoute>} />
        <Route path="/seller/stats" element={<ProtectedRoute user={user} allowedRoles={['ROLE_SELLER']}><SellerStatsPage /></ProtectedRoute>} />
        
        {/* --- Роуты Администратора --- */}
        <Route path="/admin/users" element={<ProtectedRoute user={user} allowedRoles={['ROLE_ADMIN']}><AdminUsersPage /></ProtectedRoute>} />
        <Route path="/admin/stats" element={<ProtectedRoute user={user} allowedRoles={['ROLE_ADMIN']}><AdminStatsPage /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute user={user} allowedRoles={['ROLE_ADMIN']}><AdminReportsPage /></ProtectedRoute>} />
        <Route path="/admin/moderation" element={<ProtectedRoute user={user} allowedRoles={['ROLE_ADMIN']}><AdminModerationPage /></ProtectedRoute>} />

      </Routes>
    </Layout>
  );
};

const App = () => (
  <Router>
    <AppRoutes />
  </Router>
);

export default App;