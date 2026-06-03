import api from '../api/axios';

export const createReview = (data) => api.post('/reviews', data);
export const getProductReviews = (productId) => api.get(`/reviews/${productId}`);
