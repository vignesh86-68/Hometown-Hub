import { useEffect, useState } from 'react';
import { Check, X, ShieldOff, ShieldCheck } from 'lucide-react';
import {
  listPendingCommunities,
  setCommunityApproval,
  listAllUsers,
  setUserActiveStatus,
} from '../api/admin';
import Avatar from '../components/Avatar';

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('communities');
  const [pendingCommunities, setPendingCommunities] = useState([]);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const loadCommunities = async () => {
    const data = await listPendingCommunities();
    setPendingCommunities(data.communities);
  };

  const loadUsers = async () => {
    const data = await listAllUsers();
    setUsers(data.users);
  };

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError('');
      try {
        await Promise.all([loadCommunities(), loadUsers()]);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleApproval = async (id, status) => {
    setBusyId(id);
    try {
      await setCommunityApproval(id, status);
      setPendingCommunities((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const handleUserStatus = async (id, isActive) => {
    setBusyId(id);
    try {
      await setUserActiveStatus(id, isActive);
      setUsers((prev) => prev.map((u) => (u._id === id ? { ...u, isActive } : u)));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="text-xl font-semibold text-neutral-900">Platform admin</h1>
      <p className="mt-1 text-sm text-neutral-500">Approve new communities and manage user accounts.</p>

      <div className="mt-6 flex gap-1 rounded-lg bg-neutral-100 p-1 sm:w-96">
        <button
          onClick={() => setTab('communities')}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
            tab === 'communities' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
          }`}
        >
          Pending communities ({pendingCommunities.length})
        </button>
        <button
          onClick={() => setTab('users')}
          className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
            tab === 'users' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'
          }`}
        >
          Users ({users.length})
        </button>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {isLoading ? (
        <p className="mt-6 text-sm text-neutral-500">Loading...</p>
      ) : tab === 'communities' ? (
        <div className="mt-6 flex flex-col gap-3">
          {pendingCommunities.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-neutral-300 bg-white p-6 text-center text-sm text-neutral-500">
              No communities awaiting approval.
            </p>
          ) : (
            pendingCommunities.map((c) => (
              <div key={c._id} className="rounded-2xl border border-neutral-200 bg-white p-4 transition-shadow hover:shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-neutral-900">{c.name}</p>
                    <p className="text-sm text-neutral-500">
                      {c.location?.city}
                      {c.location?.state ? `, ${c.location.state}` : ''} · created by{' '}
                      {c.createdBy?.name || 'Unknown'}
                    </p>
                    {c.description && <p className="mt-2 text-sm text-neutral-600">{c.description}</p>}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => handleApproval(c._id, 'approved')}
                      disabled={busyId === c._id}
                      className="flex items-center gap-1 rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100"
                    >
                      <Check size={14} /> Approve
                    </button>
                    <button
                      onClick={() => handleApproval(c._id, 'rejected')}
                      disabled={busyId === c._id}
                      className="flex items-center gap-1 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-100"
                    >
                      <X size={14} /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-neutral-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-neutral-100 bg-neutral-50 text-neutral-500">
              <tr>
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">Email</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-b border-neutral-50 last:border-b-0">
                  <td className="px-4 py-2.5 text-neutral-800">
                    <span className="flex items-center gap-2.5">
                      <Avatar name={u.name} size="xs" />
                      {u.name}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-neutral-500">{u.email}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        u.isActive ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-700'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => handleUserStatus(u._id, !u.isActive)}
                      disabled={busyId === u._id}
                      className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 transition-colors hover:text-neutral-900"
                    >
                      {u.isActive ? (
                        <>
                          <ShieldOff size={13} /> Deactivate
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={13} /> Reactivate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
