import React from 'react';

export default function StatsCard({ label, value, color = 'indigo', icon }) {
  const bg = {
    indigo: 'bg-indigo-50 border-indigo-200',
    green: 'bg-green-50 border-green-200',
    yellow: 'bg-yellow-50 border-yellow-200',
    red: 'bg-red-50 border-red-200',
    blue: 'bg-blue-50 border-blue-200',
    orange: 'bg-orange-50 border-orange-200',
  };

  return (
    <div className={`rounded-xl border p-5 ${bg[color] || bg.indigo}`}>
      <div className="text-sm font-medium text-gray-500">{label}</div>
      <div className="mt-1 text-2xl font-bold text-gray-900">{value}</div>
      {icon && <div className="mt-2 text-gray-400">{icon}</div>}
    </div>
  );
}
