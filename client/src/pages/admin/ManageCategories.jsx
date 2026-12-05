import { useEffect, useState } from 'react';
import { categoryApi } from '../../services/endpoints';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext.jsx';
import Button from '../../components/Button.jsx';
import Modal, { ConfirmModal } from '../../components/Modal.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Loader } from '../../components/Loader.jsx';
import { EditIcon, TrashIcon } from '../../components/Icons.jsx';

export default function ManageCategories() {
  const toast = useToast();
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    categoryApi.list().then((c) => setCats(Array.isArray(c) ? c : c.categories || [])).catch((e) => toast.error(getErrorMessage(e))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []); // eslint-disable-line

  const open = (c) => { setEditing(c); setName(c.name || ''); setErr(''); };

  const save = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return setErr('Category name needs at least 2 characters');
    setBusy(true);
    try {
      if (editing._id) await categoryApi.update(editing._id, { name: name.trim() });
      else await categoryApi.create({ name: name.trim() });
      toast.success(editing._id ? 'Category updated' : 'Category added');
      setEditing(null);
      load();
    } catch (e2) {
      setErr(getErrorMessage(e2));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await categoryApi.remove(removing._id);
      toast.success('Category deleted');
      setRemoving(null);
      load();
    } catch (e2) {
      toast.error(getErrorMessage(e2));
      setRemoving(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="admin-bar">
        <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Categories</h1>
        <Button onClick={() => open({})}>Add category</Button>
      </div>
      {loading ? <Loader /> : cats.length === 0 ? (
        <EmptyState face="🏷️" title="No categories yet" text="Create a category before adding products." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Slug</th><th>Actions</th></tr></thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c._id}>
                  <td><b>{c.name}</b></td>
                  <td className="muted">{c.slug}</td>
                  <td>
                    <div className="actions">
                      <Button size="sm" variant="secondary" onClick={() => open(c)} aria-label={`Edit ${c.name}`}><EditIcon width="16" height="16" /></Button>
                      <Button size="sm" variant="danger" onClick={() => setRemoving(c)} aria-label={`Delete ${c.name}`}><TrashIcon width="16" height="16" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <Modal title={editing._id ? 'Rename category' : 'New category'} onClose={() => setEditing(null)}>
          <form onSubmit={save} noValidate>
            <div className="field">
              <label htmlFor="cn">Category name</label>
              <input id="cn" className={`input ${err ? 'invalid' : ''}`} value={name} onChange={(e) => setName(e.target.value)} autoFocus />
              {err && <span className="field-error">{err}</span>}
            </div>
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" loading={busy}>Save</Button>
            </div>
          </form>
        </Modal>
      )}
      {removing && (
        <ConfirmModal title="Delete this category?" message={`“${removing.name}” will be removed. Categories that still have products can’t be deleted.`} loading={busy} onClose={() => setRemoving(null)} onConfirm={remove} />
      )}
    </>
  );
}
