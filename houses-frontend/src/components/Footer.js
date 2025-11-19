import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="main-footer">
      <div className="footer-links">
        <Link to="/faq">FAQ</Link>
        <Link to="/contacts">Контакты</Link>
      </div>
      <p>© {new Date().getFullYear()} PrimeEstates. Все права защищены.</p>
    </footer>
  );
};

export default Footer;