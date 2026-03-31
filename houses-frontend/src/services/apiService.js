import axios from 'axios';

const apiClient = axios.create({
  baseURL: '/api',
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

// Profile
export const getProfile = () => {
    return apiClient.get('/profile');
};
export const updateProfile = (profileData) => {
    return apiClient.put('/profile', profileData);
};
export const changePassword = (passwordData) => {
    return apiClient.put('/profile/change-password', passwordData);
};
export const verifyEmail = (data) => {
    return apiClient.post('/verify', data);
};

// Notifications
export const getNotifications = () => apiClient.get('/notifications');
export const getUnreadNotificationsCount = () => apiClient.get('/notifications/unread-count');
export const markOneNotificationAsRead = (id) => apiClient.put(`/notifications/${id}/read`);
export const markNotificationsAsRead = () => apiClient.put('/notifications/mark-read');
export const getSettings = () => apiClient.get('/profile/settings');
export const updateSettings = (settingsData) => apiClient.put('/profile/settings', settingsData);

// Admin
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
export const getAdminStatistics = () => {
    return apiClient.get('/admin/statistics');
};
export const getModerationComments = (params) => apiClient.get('/admin/comments', { params });
export const getModerationReviews = (params) => apiClient.get('/admin/reviews', { params });
export const deleteModerationComment = (id) => apiClient.delete(`/admin/comments/${id}`);
export const deleteModerationReview = (id) => apiClient.delete(`/admin/reviews/${id}`);
export const deleteProjectByAdmin = (id) => apiClient.delete(`/admin/projects/${id}`);
export const deleteContentByUser = (login) => apiClient.delete(`/admin/user/${login}/all`);

// Seller
export const getSellerProjects = (filters) => {
    return apiClient.get('/projects/my-projects', { params: filters });
};
export const createProject = (formData) => {
    return apiClient.post('/projects', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};
export const getProjectDetails = (id) => {
    return apiClient.get(`/projects/${id}`);
};
export const addComment = (projectId, commentData) => {
    return apiClient.post(`/projects/${projectId}/comments`, commentData);
};
export const updateProject = (id, formData) => {
    return apiClient.put(`/projects/${id}`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};
export const deleteProject = (id) => {
    return apiClient.delete(`/projects/${id}`);
};
export const getSellerApplications = (params) => apiClient.get('/seller/applications', { params });
export const updateApplicationStatus = (id, status) => apiClient.put(`/seller/applications/${id}/status`, { status });
export const getSellerStatistics = () => apiClient.get('/seller/statistics');

// Buyer
export const toggleFavorite = (id) => {
    return apiClient.post(`/projects/${id}/favorite`);
};
export const getFavoriteProjects = () => {
    return apiClient.get('/projects/favorites');
};
export const addReview = (projectId, reviewData) => {
    return apiClient.post(`/reviews/project/${projectId}`, reviewData);
};
export const createApplication = (projectId, applicationData) => {
    return apiClient.post(`/applications/project/${projectId}`, applicationData);
};
export const getBuyerApplications = (params) => {
    return apiClient.get('/applications/my', { params });
};
export const cancelApplication = (applicationId) => {
    return apiClient.put(`/applications/${applicationId}/cancel`);
};
export const getBuyerProjectsForFilter = () => apiClient.get('/projects/my-deals-projects');

// Common
export const getCatalogProjects = (filters) => {
    return apiClient.get('/projects/catalog', { params: filters });
};
export const getProjectsForMap = () => {
    return apiClient.get('/projects/map');
};

export const getFaq = () => apiClient.get('/content/faq');
export const updateFaq = (faqData) => apiClient.put('/content/faq', faqData);

export const getContacts = () => apiClient.get('/content/contacts');
export const updateSiteContent = (contentData) => apiClient.put('/content/site-content', contentData);

export const createReport = (reportData) => apiClient.post('/reports', reportData);
export const getAdminReports = (status) => apiClient.get('/reports/admin', { params: { status } });
export const resolveReport = (reportId) => apiClient.put(`/reports/admin/${reportId}/resolve`);

// Chat
export const getDealInfo = (chatId) => {
    return apiClient.get(`/deal/${chatId}`);
};
export const closeDeal = (chatId, reason) => apiClient.put(`/deal/${chatId}/close`, null, { params: { reason } });
export const reopenDeal = (chatId) => apiClient.put(`/deal/${chatId}/reopen`);
export const getChatHistory = (chatId) => {
    return apiClient.get(`/chat/${chatId}/history`);
};
export const uploadFileInChat = (chatId, formData) => {
    return apiClient.post(`/files/upload/${chatId}`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};
export const downloadFile = (attachmentId) => {
    return apiClient.get(`/files/download/${attachmentId}`, {
        responseType: 'blob', 
    });
};
export const getMyChats = (params) => apiClient.get('/chat/my-list', { params });

// Build Requests
export const createBuildRequest = (requestData) => {
    return apiClient.post('/build-requests', requestData);
};
export const getPendingBuildRequests = () => {
    return apiClient.get('/build-requests/pending');
};
export const getMyBuildRequests = () => {
    return apiClient.get('/build-requests/my');
};
export const acceptBuildRequest = (id) => {
    return apiClient.post(`/build-requests/${id}/accept`);
};
export const cancelBuildRequest = (id) => {
    return apiClient.put(`/build-requests/${id}/cancel`);
};

// Construction Stages
export const getStages = (projectId) => {
    return apiClient.get(`/stages/project/${projectId}`);
};
export const addStage = (projectId, stageData) => {
    return apiClient.post(`/stages/project/${projectId}`, stageData);
};
export const updateStageStatus = (stageId, status) => {
    return apiClient.put(`/stages/${stageId}/status`, null, { params: { status } });
};
export const deleteStage = (stageId) => {
    return apiClient.delete(`/stages/${stageId}`);
};
export const addStageExpense = (stageId, expenseData) => apiClient.post(`/stages/${stageId}/expenses`, expenseData);
export const deleteStageExpense = (expenseId) => apiClient.delete(`/stages/expenses/${expenseId}`);

// Documents
export const generateContract = (chatId) => {
    return apiClient.get(`/documents/deal/${chatId}/contract`, { responseType: 'blob' });
};
export const generateEstimate = (chatId) => {
    return apiClient.get(`/documents/deal/${chatId}/estimate`, { responseType: 'blob' });
};
export const generateAct = (chatId, stageId) => {
    return apiClient.get(`/documents/deal/${chatId}/act/${stageId}`, { responseType: 'blob' });
};