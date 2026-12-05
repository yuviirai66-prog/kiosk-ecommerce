import { useEffect, useState } from 'react';
import { adminApi } from '../../services/endpoints';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { dateShort } from '../../utils/format.js';
import Button from '../../components/Button.jsx';
import Pagination from '../../components/Pagination.jsx';
import { ConfirmModal } from '../../components/Modal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Loader } from '../../components/Loader.jsx';

export default function ManageUsers() {
  const toast = useToast();
  const { user: me } = useAuth();
  const [data, setData] = useState({ users: [], pages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    adminApi.users({ page, limit: 10 }).then(setData).catch((e) => toast.error(getErrorMessage(e))).finally(() => setLoading(false));
  };
  useEffect(load, [page]); // eslint-disable-line

  const toggle = async () => {
    setBusy(true);
    try {
      await adminApi.updateUser(target._id, { isActive: !target.isActive });
      toast.success(target.isActive ? 'Account deactivated' : 'Account reactivated');
      setTarget(null);
      load();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-bar"><h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Customers</h1></div>
      {loading ? <Loader /> : data.users.length === 0 ? (
        <EmptyState face="👥" title="No customers yet" text="Registered users will show up here." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {data.users.map((u) => (
                <tr key={u._id}>
                  <td><b>{u.name}</b></td>
                  <td>{u.email}</td>
                  <td><span className="pill">{u.role}</span></td>
                  <td>{dateShort(u.createdAt)}</td>
                  <td><span className={`pill ${u.isActive ? 'st-Confirmed' : 'st-Cancelled'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span></td>
                  <td>
                    {u._id !== me._id && (
                      <Button size="sm" variant={u.isActive ? 'danger' : 'secondary'} onClick={() => setTarget(u)}>{u.isActive ? 'Deactivate' : 'Reactivate'}</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={data.pages} onChange={setPage} />
      {target && (
        <ConfirmModal
          title={target.isActive ? 'Deactivate this account?' : 'Reactivate this account?'}
          message={target.isActive ? `${target.name} won’t be able to log in until you reactivate them.` : `${target.name} will be able to log in again.`}
          confirmLabel={target.isActive ? 'Deactivate' : 'Reactivate'}
          loading={busy}
          onClose={() => setTarget(null)}
          onConfirm={toggle}
        />
      )}
    </>
  );
}
