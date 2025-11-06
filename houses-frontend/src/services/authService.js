import axios from 'axios';

const API_URL = 'http://localhost:8080/api/auth';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

export const signUp = (userData) => {
  return apiClient.post('/signup', userData);
};

export const signIn = (credentials) => {
  return apiClient.post('/signin', credentials);
};

export const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

export const forgotPassword = (email) => {
  return apiClient.post('/password/forgot', { email });
};

export const resetPassword = (data) => {
  return apiClient.post('/password/reset', data);
};