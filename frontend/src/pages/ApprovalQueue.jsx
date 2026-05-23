import React, { useEffect, useState } from 'react';
import { getPendingApprovals, processApproval } from '../services/approvalService';
import StatusBadge from '../components/StatusBadge';
import toast from 'react-hot-toast';

export default function ApprovalQueue() {
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [activeId, setActiveId] = useState(null);

  const fetchPending = () => {
    getPendingApprovals().then(res => setPending(res.data)).finally(() => setLoading(false));
  };

  useEffect(() => { fetchPending(); }, []);

  const handleDecision = async (expenseId, decision) => {
    try {
      await processApproval(expenseId, { decision, comment });
      toast.success(`Expense ${decision.toLowerCase()}`);
      setActiveId(null);
      setComment('');
      fetchPending();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Approval Queue</h1>
      {pending.length === 0 ? (
        <div className="bg-white rounded-xl shadow p-8 text-center text-gray-400">No pending approvals</div>
      ) : (
        <div className="space-y-4">
          {pending.map((e) => (
            <div key={e.id} className="bg-white rounded-xl shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{e.title}</h3>
                  <p className="text-sm text-gray-500">By {e.submittedBy} &middot; {new Date(e.submittedAt).toLocaleDateString()}</p>
                  {e.description && <p className="text-sm text-gray-600 mt-1">{e.description}</p>}
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold">${parseFloat(e.amount).toFixed(2)}</div>
                  <div className="text-sm text-gray-500">{e.category}</div>
                  <StatusBadge status={e.status} />
                </div>
              </div>
              {activeId === e.id ? (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <textarea value={comment} onChange={(ev) => setComment(ev.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm mb-3"
                    placeholder="Add a comment (optional)" rows={2} />
                  <div className="flex space-x-3">
                    <button onClick={() => handleDecision(e.id, 'APPROVED')}
                      className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700">Approve</button>
                    <button onClick={() => handleDecision(e.id, 'REJECTED')}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-red-700">Reject</button>
                    <button onClick={() => { setActiveId(null); setComment(''); }}
                      className="border border-gray-300 text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-50">Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="mt-4">
                  <button onClick={() => setActiveId(e.id)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">Review</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
