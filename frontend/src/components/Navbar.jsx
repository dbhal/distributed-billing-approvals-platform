import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-indigo-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold tracking-tight">LedgerFlow</Link>
        <div className="flex items-center space-x-6">
          <Link to="/" className="hover:text-indigo-200 text-sm font-medium">Dashboard</Link>
          <Link to="/expenses" className="hover:text-indigo-200 text-sm font-medium">Expenses</Link>
          {(user.role === 'MANAGER' || user.role === 'FINANCE' || user.role === 'ADMIN') && (
            <Link to="/approvals" className="hover:text-indigo-200 text-sm font-medium">Approvals</Link>
          )}
          {(user.role === 'FINANCE' || user.role === 'ADMIN') && (
            <Link to="/reimbursements" className="hover:text-indigo-200 text-sm font-medium">Reimbursements</Link>
          )}
          {user.role === 'ADMIN' && (
            <Link to="/admin" className="hover:text-indigo-200 text-sm font-medium">Admin</Link>
          )}
          <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-indigo-500">
            <span className="text-sm">{user.fullName}</span>
            <span className="text-xs bg-indigo-500 px-2 py-1 rounded">{user.role}</span>
            <button onClick={handleLogout} className="text-sm bg-indigo-800 hover:bg-indigo-900 px-3 py-1 rounded">
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
