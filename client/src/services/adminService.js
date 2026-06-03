import api from '../api/axios';

export const getDashboardStats = () => api.get('/admin/stats');
export const getUsers = () => api.get('/admin/users');
export const updateUser = (id, data) => api.put(`/admin/users/${id}`, data);
