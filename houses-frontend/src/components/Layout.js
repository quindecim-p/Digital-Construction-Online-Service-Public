import React from 'react';
import Header from './Header';
import Footer from './Footer';

const Layout = ({ children, user, onLogout }) => {
  return (
    <>
      <Header user={user} onLogout={onLogout} />
      <main className="main-content">
        {children}
      </main>
      <Footer />
    </>
  );
};

export default Layout;