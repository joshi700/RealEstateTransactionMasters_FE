import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const auth = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  me: () => api.get('/auth/me'),
  changePassword: (currentPassword, newPassword) => 
    api.post('/auth/change-password', { currentPassword, newPassword }),
};

// Users
export const users = {
  getAll: () => api.get('/users'),
  getBrokers: () => api.get('/users/brokers'),
  create: (userData) => api.post('/users', userData),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  resetPassword: (id, newPassword) => 
    api.post(`/users/${id}/reset-password`, { newPassword }),
  delete: (id) => api.delete(`/users/${id}`),
};

// Leads
export const leads = {
  getAll: (params) => api.get('/leads', { params }),
  getById: (leadId) => api.get(`/leads/${leadId}`),
  getStats: () => api.get('/leads/stats/summary'),
  getStatuses: () => api.get('/leads/meta/statuses'),
};

// Upload
export const upload = {
  uploadFile: (formData) => 
    api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getHistory: () => api.get('/upload/history'),
  getUploadDetails: (id) => api.get(`/upload/history/${id}`),
  downloadTemplate: () => 
    api.get('/upload/template', { responseType: 'blob' }),
};

export default api;
