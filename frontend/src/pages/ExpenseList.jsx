import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyExpenses } from '../services/expenseService';
import StatusBadge from '../components/StatusBadge';

export default function ExpenseList() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyExpenses().then(res => setExpenses(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Expenses</h1>
        <Link to="/expenses/new" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
          + New Expense
        </Link>
      </div>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-6 py-3">Title</th>
              <th className="text-left px-6 py-3">Description</th>
              <th className="text-left px-6 py-3">Amount</th>
              <th className="text-left px-6 py-3">Category</th>
              <th className="text-left px-6 py-3">Status</th>
              <th className="text-left px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {expenses.map((e) => (
              <tr key={e.id} className="hover:bg-gray-50">
                <td className="px-6 py-3">
                  <Link to={`/expenses/${e.id}`} className="text-indigo-600 hover:underline font-medium">{e.title}</Link>
                </td>
                <td className="px-6 py-3 text-gray-500 truncate max-w-xs">{e.description}</td>
                <td className="px-6 py-3 font-semibold">${parseFloat(e.amount).toFixed(2)}</td>
                <td className="px-6 py-3">{e.category}</td>
                <td className="px-6 py-3"><StatusBadge status={e.status} /></td>
                <td className="px-6 py-3 text-gray-500">{new Date(e.submittedAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-400">No expenses submitted yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
