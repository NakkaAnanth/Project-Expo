import { useCallback, useEffect, useState } from 'react';
import { FiSearch } from 'react-icons/fi';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import { adminApi } from '../../services/api';
import useAuth from '../../hooks/useAuth';
import { showError, showSuccess } from '../../utils/alerts';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.users({
        role: roleFilter,
        search: search.trim(),
      });
      setUsers(data.users || []);
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, search]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleRoleChange = async (userId, nextRole) => {
    try {
      const res = await adminApi.updateUserRole(userId, { role: nextRole });
      showSuccess('Role Updated', res.message);
      loadUsers();
    } catch (err) {
      showError('Update Failed', err.message);
    }
  };

  const handleToggleActive = async (targetUser) => {
    try {
      const res = await adminApi.updateUserRole(targetUser._id, {
        isActive: !targetUser.isActive,
      });
      showSuccess('Status Updated', res.message);
      loadUsers();
    } catch (err) {
      showError('Update Failed', err.message);
    }
  };

  return (
    <DashboardLayout
      title="User & Role Management"
      subtitle="Manage student, mentor, and administrator accounts"
    >
      <div className="space-y-6">
        <div className="card-surface p-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-8">
              <FiSearch className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search users by name or email..."
                className="input-field pl-10"
              />
            </div>
            <div className="sm:col-span-4">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="input-field"
              >
                <option value="">All Roles</option>
                <option value="student">Students</option>
                <option value="mentor">Mentors</option>
                <option value="admin">Administrators</option>
              </select>
            </div>
          </div>
        </div>

        <ErrorMessage message={error} onRetry={loadUsers} />

        {loading ? (
          <LoadingSpinner message="Loading user directory..." />
        ) : users.length === 0 ? (
          <div className="card-surface p-8 text-center text-sm text-slate-500">
            No matching users found.
          </div>
        ) : (
          <div className="card-surface overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-5 py-3.5">Profile Info</th>
                    <th className="px-5 py-3.5">Role</th>
                    <th className="px-5 py-3.5">Account Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => {
                    const isSelf = u._id === currentUser?._id;
                    return (
                      <tr key={u._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5">
                          <p className="font-semibold text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-slate-600">
                          {u.role === 'student' && u.profile ? (
                            <>
                              {u.profile.registrationNumber} • {u.profile.department} (Sem{' '}
                              {u.profile.semester})
                            </>
                          ) : u.role === 'mentor' && u.profile ? (
                            <>
                              {u.profile.department} • {u.profile.specialization}
                            </>
                          ) : (
                            'System Administrator'
                          )}
                        </td>
                        <td className="px-5 py-3.5">
                          <select
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) => handleRoleChange(u._id, e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold capitalize text-slate-700 disabled:bg-slate-100"
                          >
                            <option value="student">student</option>
                            <option value="mentor">mentor</option>
                            <option value="admin">admin</option>
                          </select>
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              u.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-rose-50 text-rose-700'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Deactivated'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => handleToggleActive(u)}
                            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
