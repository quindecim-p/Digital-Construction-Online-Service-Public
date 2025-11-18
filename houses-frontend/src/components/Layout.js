import React from 'react';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children, onLogout }) => {
  return (
    <>
      <Header onLogout={onLogout} />
      <main className="main-content">
        {children}
      </main>
      <Footer />
    </>
  );
};

export default Layout;