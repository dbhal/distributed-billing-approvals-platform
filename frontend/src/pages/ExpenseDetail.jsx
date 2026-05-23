import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getExpenseById } from '../services/expenseService';
import { getApprovalHistory } from '../services/approvalService';
import StatusBadge from '../components/StatusBadge';

export default function ExpenseDetail() {
  const { id } = useParams();
  const [expense, setExpense] = useState(null);
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getExpenseById(id),
      getApprovalHistory(id).catch(() => ({ data: [] }))
    ]).then(([expRes, appRes]) => {
      setExpense(expRes.data);
      setApprovals(appRes.data);
    }).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!expense) return <div className="p-8 text-center text-red-500">Expense not found</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/expenses" className="text-indigo-600 hover:underline text-sm mb-4 inline-block">&larr; Back to Expenses</Link>
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{expense.title}</h1>
          <StatusBadge status={expense.status} />
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><span className="text-gray-500">Amount:</span> <span className="font-semibold text-lg">${parseFloat(expense.amount).toFixed(2)}</span></div>
          <div><span className="text-gray-500">Category:</span> {expense.category}</div>
          <div><span className="text-gray-500">Submitted by:</span> {expense.submittedBy}</div>
          <div><span className="text-gray-500">Date:</span> {new Date(expense.submittedAt).toLocaleDateString()}</div>
        </div>
        {expense.description && (
          <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm text-gray-700">{expense.description}</div>
        )}
        {expense.status === 'FLAGGED' && (
          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-800">
            This expense has been flagged for anomaly review by our AI detection system.
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">Approval History</h2>
        {approvals.length === 0 ? (
          <p className="text-gray-400 text-sm">No approvals yet</p>
        ) : (
          <div className="space-y-3">
            {approvals.map((a, i) => (
              <div key={i} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg text-sm">
                <span className={`w-2 h-2 rounded-full ${a.decision === 'APPROVED' ? 'bg-green-500' : 'bg-red-500'}`} />
                <span className="font-medium">Tier {a.tier}</span>
                <span className={a.decision === 'APPROVED' ? 'text-green-700' : 'text-red-700'}>{a.decision}</span>
                {a.comment && <span className="text-gray-500">— {a.comment}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
