import { useEffect, useState } from 'react';
import { addressApi, authApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/Button.jsx';
import AddressForm from '../components/AddressForm.jsx';
import Modal, { ConfirmModal } from '../components/Modal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { EditIcon, TrashIcon } from '../components/Icons.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('details');
  const [form, setForm] = useState({ name: user.name, phone: user.phone || '' });
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwErr, setPwErr] = useState('');
  const [addresses, setAddresses] = useState([]);
  const [editing, setEditing] = useState(null); // null | {} (new) | address
  const [removing, setRemoving] = useState(null);
  const [busy, setBusy] = useState(false);

  const loadAddresses = () =>
    addressApi.list().then((l) => setAddresses(Array.isArray(l) ? l : l.addresses || [])).catch(() => {});
  useEffect(() => { loadAddresses(); }, []);

  const saveDetails = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Name is too short');
    if (form.phone && !/^\d{10}$/.test(form.phone)) return toast.error('Phone must be 10 digits');
    setSaving(true);
    try {
      const d = await authApi.updateProfile(form);
      setUser(d.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwErr('');
    if (pw.newPassword.length < 8 || !/[A-Za-z]/.test(pw.newPassword) || !/\d/.test(pw.newPassword)) return setPwErr('New password needs 8+ characters with a letter and a number');
    if (pw.newPassword !== pw.confirm) return setPwErr('New passwords don’t match');
    setSaving(true);
    try {
      await authApi.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      toast.success('Password changed');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setPwErr(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const saveAddress = async (data) => {
    setBusy(true);
    try {
      if (editing._id) await addressApi.update(editing._id, data);
      else await addressApi.create(data);
      toast.success('Address saved');
      setEditing(null);
      loadAddresses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const removeAddress = async () => {
    setBusy(true);
    try {
      await addressApi.remove(removing._id);
      toast.success('Address deleted');
      setRemoving(null);
      loadAddresses();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page container" style={{ paddingBottom: '4rem' }}>
      <div className="profile-head">
        <div className="avatar">{user.name.charAt(0).toUpperCase()}</div>
        <div>
          <h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.8rem)' }}>{user.name}</h1>
          <span className="muted">{user.email}</span> <span className="pill">{user.role}</span>
        </div>
      </div>
      <div className="tabs">
        {[['details', 'My details'], ['addresses', 'Addresses'], ['password', 'Password']].map(([k, l]) => (
          <button key={k} className={`tab ${tab === k ? 'on' : ''}`} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>

      {tab === 'details' && (
        <form className="box" style={{ maxWidth: 520 }} onSubmit={saveDetails} noValidate>
          <div className="field"><label htmlFor="pn">Full name</label><input id="pn" className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="pe">Email</label><input id="pe" className="input" value={user.email} disabled /></div>
          <div className="field"><label htmlFor="pp">Phone</label><input id="pp" className="input" inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <Button type="submit" loading={saving}>Save changes</Button>
        </form>
      )}

      {tab === 'addresses' && (
        <div>
          <Button style={{ marginBottom: '1.4rem' }} onClick={() => setEditing({})}>Add an address</Button>
          {addresses.length === 0 ? (
            <EmptyState face="🏠" title="No saved addresses" text="Add one now to check out faster next time." />
          ) : (
            <div className="grid-2">
              {addresses.map((a) => (
                <div key={a._id} className="addr-card">
                  <b>{a.fullName}</b>
                  <p className="muted">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}</p>
                  <p className="muted">Phone {a.phone}</p>
                  <div className="actions" style={{ marginTop: '.7rem' }}>
                    <Button size="sm" variant="secondary" onClick={() => setEditing(a)}><EditIcon width="16" height="16" /> Edit</Button>
                    <Button size="sm" variant="danger" onClick={() => setRemoving(a)}><TrashIcon width="16" height="16" /> Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'password' && (
        <form className="box" style={{ maxWidth: 520 }} onSubmit={changePassword} noValidate>
          {pwErr && <div className="alert" role="alert">{pwErr}</div>}
          <div className="field"><label htmlFor="cpw">Current password</label><input id="cpw" type="password" className="input" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
          <div className="field"><label htmlFor="npw">New password</label><input id="npw" type="password" className="input" autoComplete="new-password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></div>
          <div className="field"><label htmlFor="cnpw">Confirm new password</label><input id="cnpw" type="password" className="input" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></div>
          <Button type="submit" loading={saving}>Update password</Button>
        </form>
      )}

      {editing && (
        <Modal title={editing._id ? 'Edit address' : 'New address'} onClose={() => setEditing(null)}>
          <AddressForm initial={editing} saving={busy} onSubmit={saveAddress} onCancel={() => setEditing(null)} />
        </Modal>
      )}
      {removing && (
        <ConfirmModal title="Delete this address?" message={`${removing.line1}, ${removing.city} will be removed from your account.`} loading={busy} onClose={() => setRemoving(null)} onConfirm={removeAddress} />
      )}
    </div>
  );
}
