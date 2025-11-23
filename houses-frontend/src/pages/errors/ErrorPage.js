import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

const ErrorPage = ({ code, title, message, showBackButton = false }) => {
  const navigate = useNavigate();

  return (
    <div className="error-container">
      <div className="error-content">
        <h1 className="error-code">{code}</h1>
        <h2 className="error-title">{title}</h2>
        <p className="error-message">{message}</p>
        
        <div className="cta-buttons" style={{ justifyContent: 'center' }}>
            <Link to="/" className="cta-button primary">
                На главную
            </Link>
            {showBackButton && (
                <button onClick={() => navigate(-1)} className="cta-button secondary">
                    Назад
                </button>
            )}
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;