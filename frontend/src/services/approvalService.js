import api from './api';

export const getPendingApprovals = () => api.get('/approvals/pending');
export const processApproval = (expenseId, data) => api.post(`/approvals/${expenseId}`, data);
export const getApprovalHistory = (expenseId) => api.get(`/approvals/${expenseId}/history`);
