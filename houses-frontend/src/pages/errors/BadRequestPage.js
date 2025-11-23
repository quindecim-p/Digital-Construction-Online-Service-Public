import React from 'react';
import ErrorPage from './ErrorPage';

const BadRequestPage = () => {
  return (
    <ErrorPage 
      code="400" 
      title="Неверный запрос" 
      message="Сервер не смог обработать ваш запрос из-за неверного синтаксиса."
      showBackButton={true}
    />
  );
};

export default BadRequestPage;