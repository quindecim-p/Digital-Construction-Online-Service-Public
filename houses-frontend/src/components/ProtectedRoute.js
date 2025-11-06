import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ user, allowedRoles, children }) => {
  if (!user) {
    // Если пользователь не залогинен, отправляем на страницу входа
    return <Navigate to="/login" />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Если у пользователя нет нужной роли, отправляем на главную
    return <Navigate to="/" />;
  }

  // Если все в порядке, показываем страницу
  return children;
};

export default ProtectedRoute;