import React from 'react';
import ErrorPage from './ErrorPage';

const NotFoundPage = () => {
  return (
    <ErrorPage 
      code="404" 
      title="Страница не найдена" 
      message="К сожалению, страница, которую вы ищете, не существует или была перемещена." 
    />
  );
};

export default NotFoundPage;