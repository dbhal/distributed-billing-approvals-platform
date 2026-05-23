import api from './api';

export const getMyExpenses = () => api.get('/expenses/my');
export const getAllExpenses = () => api.get('/expenses');
export const getExpenseById = (id) => api.get(`/expenses/${id}`);
export const createExpense = (data) => api.post('/expenses', data);
