import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import StatsCard from '../components/StatsCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminPanel() {
  const [stats, setStats] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/admin').catch(() => ({ data: {} })),
      api.get('/admin/expenses').catch(() => ({ data: [] })),
      api.get('/admin/users').catch(() => ({ data: [] }))
    ]).then(([statsRes, expRes, usersRes]) => {
      setStats(statsRes.data);
      setExpenses(expRes.data);
      setUsers(usersRes.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;

  const statusData = [
    { name: 'Pending', value: stats?.pendingCount || 0 },
    { name: 'Approved', value: stats?.approvedCount || 0 },
    { name: 'Rejected', value: stats?.rejectedCount || 0 },
    { name: 'Flagged', value: stats?.flaggedCount || 0 },
  ].filter(d => d.value > 0);

  const categoryData = expenses.reduce((acc, e) => {
    const existing = acc.find(x => x.name === e.category);
    if (existing) { existing.value += parseFloat(e.amount); }
    else { acc.push({ name: e.category, value: parseFloat(e.amount) }); }
    return acc;
  }, []);

  const monthlyData = expenses.reduce((acc, e) => {
    const month = new Date(e.submittedAt).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
    const existing = acc.find(x => x.name === month);
    if (existing) { existing.amount += parseFloat(e.amount); existing.count += 1; }
    else { acc.push({ name: month, amount: parseFloat(e.amount), count: 1 }); }
    return acc;
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Admin Panel</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <StatsCard label="Total Expenses" value={stats?.totalExpenses || 0} color="indigo" />
        <StatsCard label="Total Users" value={users.length} color="blue" />
        <StatsCard label="Approved Amount" value={`$${(stats?.approvedAmount || 0).toLocaleString()}`} color="green" />
        <StatsCard label="Flagged" value={stats?.flaggedCount || 0} color="orange" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Spending by Category</h2>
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
          <h2 className="text-lg font-semibold mb-4">Status Distribution</h2>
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

      {monthlyData.length > 1 && (
        <div className="bg-white rounded-xl shadow p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4">Monthly Spending Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyData}>
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
              <Line type="monotone" dataKey="amount" stroke="#4f46e5" strokeWidth={2} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold">Users</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-6 py-3">Name</th>
                <th className="text-left px-6 py-3">Email</th>
                <th className="text-left px-6 py-3">Role</th>
                <th className="text-left px-6 py-3">Dept</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 font-medium">{u.fullName}</td>
                  <td className="px-6 py-3 text-gray-500">{u.email}</td>
                  <td className="px-6 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                      u.role === 'MANAGER' ? 'bg-blue-100 text-blue-700' :
                      u.role === 'FINANCE' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{u.role}</span>
                  </td>
                  <td className="px-6 py-3 text-gray-500">{u.department}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl shadow overflow-hidden">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold">All Expenses</h2>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="text-left px-6 py-3">Title</th>
                <th className="text-left px-6 py-3">Amount</th>
                <th className="text-left px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {expenses.slice(0, 15).map((e) => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3">
                    <Link to={`/expenses/${e.id}`} className="text-indigo-600 hover:underline">{e.title}</Link>
                  </td>
                  <td className="px-6 py-3 font-semibold">${parseFloat(e.amount).toFixed(2)}</td>
                  <td className="px-6 py-3"><StatusBadge status={e.status} /></td>
                </tr>
              ))}
              {expenses.length === 0 && (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-gray-400">No expenses</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
