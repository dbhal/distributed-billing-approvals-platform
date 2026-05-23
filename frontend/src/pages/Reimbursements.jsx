import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

export default function Reimbursements() {
  const { user } = useAuth();
  const [reimbursements, setReimbursements] = useState([]);
  const [approved, setApproved] = useState([]);
  const [loading, setLoading] = useState(true);

  const isFinance = user?.role === 'FINANCE' || user?.role === 'ADMIN';

  const fetchData = async () => {
    try {
      const [reimbRes] = await Promise.all([
        api.get('/api/reimbursements')
      ]);
      setReimbursements(reimbRes.data);

      if (isFinance) {
        const appRes = await api.get('/api/reimbursements/approved-expenses');
        setApproved(appRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleProcess = async (expenseId) => {
    try {
      await api.post(`/api/reimbursements/process/${expenseId}`, { method: 'DIRECT_DEPOSIT' });
      toast.success('Reimbursement processed');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to process');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Reimbursements</h1>

      {isFinance && approved.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-semibold mb-4 text-gray-700">Approved Expenses — Ready to Reimburse</h2>
          <div className="bg-white rounded-xl shadow overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="text-left px-6 py-3">Title</th>
                  <th className="text-left px-6 py-3">Submitted By</th>
                  <th className="text-left px-6 py-3">Amount</th>
                  <th className="text-left px-6 py-3">Category</th>
                  <th className="text-left px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {approved.map((e) => (
                  <tr key={e.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 font-medium">{e.title}</td>
                    <td className="px-6 py-3 text-gray-500">{e.submittedBy}</td>
                    <td className="px-6 py-3 font-semibold">${parseFloat(e.amount).toFixed(2)}</td>
                    <td className="px-6 py-3">{e.category}</td>
                    <td className="px-6 py-3">
                      <button onClick={() => handleProcess(e.id)}
                        className="bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm hover:bg-green-700">
                        Process Reimbursement
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <h2 className="text-lg font-semibold mb-4 text-gray-700">Reimbursement History</h2>
      <div className="bg-white rounded-xl shadow overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-6 py-3">Expense</th>
              <th className="text-left px-6 py-3">Amount</th>
              <th className="text-left px-6 py-3">Method</th>
              <th className="text-left px-6 py-3">Status</th>
              <th className="text-left px-6 py-3">Processed Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {reimbursements.map((r) => (
              <tr key={r.id} className="hover:bg-gray-50">
                <td className="px-6 py-3 font-medium">{r.expenseTitle || `Expense #${r.expenseId}`}</td>
                <td className="px-6 py-3 font-semibold">${parseFloat(r.amount).toFixed(2)}</td>
                <td className="px-6 py-3">{r.method?.replace('_', ' ')}</td>
                <td className="px-6 py-3"><StatusBadge status={r.status} /></td>
                <td className="px-6 py-3 text-gray-500">{new Date(r.processedAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {reimbursements.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No reimbursements yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
