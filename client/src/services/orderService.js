import api from '../api/axios';

export const createOrder = (data) => api.post('/orders', data);
export const getMyOrders = () => api.get('/orders');
export const getOrder = (id) => api.get(`/orders/${id}`);
export const getAllOrders = () => api.get('/orders/all');
export const updateOrderStatus = (id, data) => api.put(`/orders/${id}`, data);
