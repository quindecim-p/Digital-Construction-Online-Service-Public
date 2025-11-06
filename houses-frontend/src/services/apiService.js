import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Это "перехватчик" запросов. Он будет добавлять заголовок с токеном
// к КАЖДОМУ запросу, отправленному через apiClient
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;

// Методы для работы с профилем
export const getProfile = () => {
    return apiClient.get('/profile');
};

export const updateProfile = (profileData) => {
    return apiClient.put('/profile', profileData);
};

export const changePassword = (passwordData) => {
    return apiClient.put('/profile/change-password', passwordData);
};