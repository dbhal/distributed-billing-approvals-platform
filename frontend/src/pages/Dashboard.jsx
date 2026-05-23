import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getStats, getAdminStats } from '../services/dashboardService';
import { getMyExpenses } from '../services/expenseService';
import StatsCard from '../components/StatsCard';
import StatusBadge from '../components/StatusBadge';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, expensesRes] = await Promise.all([
          user.role === 'ADMIN' ? getAdminStats() : getStats(),
          getMyExpenses()
        ]);
        setStats(statsRes.data);
        setExpenses(expensesRes.data.slice(0, 10));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user.role]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  const categoryData = expenses.reduce((acc, e) => {
    const existing = acc.find(x => x.name === e.category);
    if (existing) { existing.value += parseFloat(e.amount); }
    else { acc.push({ name: e.category, value: parseFloat(e.amount) }); }
    return acc;
  }, []);

  const statusData = [
    { name: 'Pending', value: stats?.pendingCount || 0 },
    { name: 'Approved', value: stats?.approvedCount || 0 },
    { name: 'Rejected', value: stats?.rejectedCount || 0 },
    { name: 'Flagged', value: stats?.flaggedCount || 0 },
  ].filter(d => d.value > 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Expenses" value={stats?.totalExpenses || 0} color="indigo" />
        <StatsCard label="Pending" value={stats?.pendingCount || 0} color="yellow" />
        <StatsCard label="Approved Amount" value={`$${(stats?.approvedAmount || 0).toLocaleString()}`} color="green" />
        <StatsCard label="Flagged" value={stats?.flaggedCount || 0} color="orange" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Expenses by Category</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={categoryData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
              <Bar dataKey="value" fill="#4f46e5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Status Breakdown</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold">Recent Expenses</h2>
          <Link to="/expenses/new" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">
            + New Expense
          </Link>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-6 py-3">Title</th>
              <th className="text-left px-6 py-3">Amount</th>
              <th className="text-left px-6 py-3">Category</th>
              <th className="text-left px-6 py-3">Status</th>
              <th className="text-left px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {expenses.map((e) => (
              <tr key={e.id} className="hover:bg-gray-50 cursor-pointer">
                <td className="px-6 py-3">
                  <Link to={`/expenses/${e.id}`} className="text-indigo-600 hover:underline">{e.title}</Link>
                </td>
                <td className="px-6 py-3 font-medium">${parseFloat(e.amount).toFixed(2)}</td>
                <td className="px-6 py-3">{e.category}</td>
                <td className="px-6 py-3"><StatusBadge status={e.status} /></td>
                <td className="px-6 py-3 text-gray-500">{new Date(e.submittedAt).toLocaleDateString()}</td>
              </tr>
            ))}
            {expenses.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-400">No expenses yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
