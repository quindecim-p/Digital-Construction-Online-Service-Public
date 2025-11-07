import React from 'react';
import ErrorPage from './ErrorPage';

const ForbiddenPage = () => {
  return (
    <ErrorPage 
      code="403" 
      title="Доступ запрещен" 
      message="У вас нет необходимых прав для просмотра этой страницы." 
    />
  );
};

export default ForbiddenPage;