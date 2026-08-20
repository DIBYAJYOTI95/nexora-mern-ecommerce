import React, { useState, useEffect } from 'react';
import { Users, Shield, Check, UserX } from 'lucide-react';
import api from '../api/axios';
import { useDispatch } from 'react-redux';
import { showToast } from '../store/toastSlice';

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data || []);
    } catch (err) {
      console.error('Fetch users error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'customer' : 'admin';
    try {
      await api.put(`/admin/users/${userId}`, { role: newRole });
      dispatch(showToast({ type: 'success', message: `User role changed to ${newRole}` }));
      fetchUsers();
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Failed to update user role' }));
    }
  };

  const handleToggleActive = async (userId, currentStatus) => {
    try {
      await api.put(`/admin/users/${userId}`, { isActive: !currentStatus });
      dispatch(showToast({ type: 'success', message: `User status updated` }));
      fetchUsers();
    } catch (err) {
      dispatch(showToast({ type: 'error', message: err.message || 'Failed to update user status' }));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-6 border-b border-slate-900">
        <h1 className="text-2xl font-black text-white flex items-center gap-2">
          <Users className="w-6 h-6 text-violet-400" /> User & Role Management
        </h1>
        <p className="text-xs text-slate-400 font-mono">Manage accounts, RBAC permissions, and access status</p>
      </div>

      <div className="glass-panel rounded-3xl p-6 border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-400 uppercase font-mono border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-900/60">
                  <td className="py-3 px-4 flex items-center gap-3 font-bold text-white">
                    <img src={u.avatar} alt="" className="w-8 h-8 rounded-full object-cover bg-slate-800" />
                    <span>{u.name}</span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-300">{u.email}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        u.role === 'admin'
                          ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {u.isActive ? (
                      <span className="text-emerald-400 font-bold">Active</span>
                    ) : (
                      <span className="text-rose-400 font-bold">Deactivated</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleToggleRole(u._id, u.role)}
                      className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-white font-semibold"
                    >
                      Toggle Role ({u.role === 'admin' ? 'Make Customer' : 'Make Admin'})
                    </button>
                    <button
                      onClick={() => handleToggleActive(u._id, u.isActive)}
                      className={`px-2.5 py-1 rounded-lg font-semibold ${
                        u.isActive ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'
                      }`}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
