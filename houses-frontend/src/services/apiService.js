import axios from 'axios';

const apiClient = axios.create({
  baseURL: 'http://localhost:8080/api',
});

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

export const getProfile = () => {
    return apiClient.get('/profile');
};

export const updateProfile = (profileData) => {
    return apiClient.put('/profile', profileData);
};

export const changePassword = (passwordData) => {
    return apiClient.put('/profile/change-password', passwordData);
};

export const getAdminUsers = (params) => {
    return apiClient.get('/admin/users', { params });
};

export const deleteUser = (userId) => apiClient.delete(`/admin/users/${userId}`);
export const blockUser = (userId) => apiClient.put(`/admin/users/${userId}/block`);
export const unblockUser = (userId) => apiClient.put(`/admin/users/${userId}/unblock`);
export const updateUserByAdmin = (userId, userData) => apiClient.put(`/admin/users/${userId}`, userData);
export const createUserByAdmin = (userData) => {
    return apiClient.post('/admin/users', userData);
};