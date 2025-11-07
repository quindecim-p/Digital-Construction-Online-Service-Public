import React from 'react';
import { Link } from 'react-router-dom';

const ErrorPage = ({ code, title, message }) => {
  return (
    <div className="error-container">
      <div className="error-content">
        <h1 className="error-code">{code}</h1>
        <h2 className="error-title">{title}</h2>
        <p className="error-message">{message}</p>
        <Link to="/" className="cta-button primary">
          Вернуться на главную
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;