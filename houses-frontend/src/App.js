import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layout
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

// Auth
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';

// Profile
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';

// Common
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProjectsMapPage from './pages/ProjectsMapPage';
import FaqPage from './pages/FaqPage';
import ContactsPage from './pages/ContactsPage';
import ReportProblemPage from './pages/ReportProblemPage';
import ProjectPage from './pages/ProjectPage';
import ChatsPage from './pages/ChatsPage';
import DealPage from './pages/DealPage';

// Notifications
import NotificationsPage from './pages/NotificationsPage';
import { NotificationProvider } from './context/NotificationContext';

// Buyer Pages
import MyApplicationsPage from './pages/buyer/MyApplicationsPage';
import FavoritesPage from './pages/buyer/FavoritesPage';
import ApplicationPage from './pages/buyer/ApplicationPage';

// Seller Pages
import SellerProjectsPage from './pages/seller/SellerProjectsPage';
import EditProjectPage from './pages/seller/EditProjectPage';
import CreateProjectPage from './pages/seller/CreateProjectPage';
import SellerApplicationsPage from './pages/seller/SellerApplicationsPage';
import SellerStatsPage from './pages/seller/SellerStatsPage';

// Admin Pages
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminStatsPage from './pages/admin/AdminStatsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminModerationPage from './pages/admin/AdminModerationPage';

// Error Pages
import ForbiddenPage from './pages/errors/ForbiddenPage';
import NotFoundPage from './pages/errors/NotFoundPage';
import ServerErrorPage from './pages/errors/ServerErrorPage';
import BadRequestPage from './pages/errors/BadRequestPage';

// Build Pages
import CreateBuildRequestPage from './pages/buyer/CreateBuildRequestPage';
import BuildRequestsMarketPage from './pages/seller/BuildRequestsMarketPage';

import './App.css';

const AppRoutes = () => {
  const { currentUser, isLoading, login, logout } = useAuth();
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    login();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (isLoading) {
    return <div className="loading-spinner"></div>;
  }

  return (
    <Layout user={currentUser} onLogout={handleLogout}>
      <Routes>
        <Route path="/" element={<HomePage user={currentUser} />} />
        <Route path="/login" element={currentUser ? <Navigate to="/" /> : <LoginPage onLogin={handleLoginSuccess} />} />
        <Route path="/register" element={currentUser ? <Navigate to="/" /> : <RegisterPage onLogin={handleLoginSuccess} />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route path="/profile" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER', 'ROLE_SELLER', 'ROLE_ADMIN']}><ProfilePage /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER', 'ROLE_SELLER', 'ROLE_ADMIN']}><NotificationsPage /></ProtectedRoute>} />
        <Route path="/settings" element={currentUser ? <SettingsPage /> : <Navigate to="/login" />}/>

        <Route path="/projects" element={<CatalogPage />} />
        <Route path="/map" element={<ProjectsMapPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/contacts" element={<ContactsPage />} />
        <Route path="/report-problem" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER', 'ROLE_SELLER', 'ROLE_ADMIN']}><ReportProblemPage /></ProtectedRoute>} />
        <Route path="/chats" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER', 'ROLE_SELLER']}><ChatsPage /></ProtectedRoute>} />
        <Route path="/chats/:chatId" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER', 'ROLE_SELLER']}><DealPage /></ProtectedRoute>} />

        <Route path="/projects/:id" element={<ProjectPage />} />
        <Route path="/projects/:id/apply" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER']}><ApplicationPage /></ProtectedRoute>} />
        <Route path="/my-applications" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER']}><MyApplicationsPage /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER']}><FavoritesPage /></ProtectedRoute>} />
        <Route path="/build-request/new" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_BUYER']}><CreateBuildRequestPage /></ProtectedRoute>} />

        <Route path="/seller/projects" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_SELLER']}><SellerProjectsPage /></ProtectedRoute>} />
        <Route path="/seller/projects/:id" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_SELLER']}><ProjectPage /></ProtectedRoute>} />
        <Route path="/seller/projects/:id/edit" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_SELLER']}><EditProjectPage /></ProtectedRoute>} />
        <Route path="/seller/projects/new" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_SELLER']}><CreateProjectPage /></ProtectedRoute>} />
        <Route path="/seller/applications" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_SELLER']}><SellerApplicationsPage /></ProtectedRoute>} />
        <Route path="/seller/stats" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_SELLER']}><SellerStatsPage /></ProtectedRoute>} />
        <Route path="/seller/market" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_SELLER']}><BuildRequestsMarketPage /></ProtectedRoute>} />
        
        <Route path="/admin/users" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_ADMIN']}><AdminUsersPage onForceLogout={handleLogout} /> </ProtectedRoute>} />
        <Route path="/admin/stats" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_ADMIN']}><AdminStatsPage /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_ADMIN']}><AdminReportsPage /></ProtectedRoute>} />
        <Route path="/admin/moderation" element={<ProtectedRoute user={currentUser} allowedRoles={['ROLE_ADMIN']}><AdminModerationPage /></ProtectedRoute>} />

        <Route path="/forbidden" element={<ForbiddenPage />} />
        <Route path="/server-error" element={<ServerErrorPage />} />
        <Route path="/bad-request" element={<BadRequestPage />} />
        
        <Route path="*" element={<NotFoundPage />} />

      </Routes>
    </Layout>
  );
};

const App = () => (
  <AuthProvider>
    <NotificationProvider>
      <Router>
        <AppRoutes />
      </Router>
    </NotificationProvider>
  </AuthProvider>
);

export default App;