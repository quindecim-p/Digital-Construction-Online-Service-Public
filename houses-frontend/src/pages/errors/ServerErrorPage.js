import React from 'react';
import ErrorPage from './ErrorPage';

const ServerErrorPage = () => {
  return (
    <ErrorPage 
      code="500" 
      title="Внутренняя ошибка" 
      message="Что-то пошло не так на сервере. Мы уже работаем над устранением проблемы."
      showBackButton={true}
    />
  );
};

export default ServerErrorPage;