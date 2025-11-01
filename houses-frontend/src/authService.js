import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api/auth',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const signUp = (userData) => {
  return apiClient.post('/signup', userData);
};

export const signIn = (credentials) => {
  return apiClient.post('/signin', credentials);
};