import api from './api';

export const getStats = () => api.get('/dashboard/stats');
export const getAdminStats = () => api.get('/dashboard/admin');
