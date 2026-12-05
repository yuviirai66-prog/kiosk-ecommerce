import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { authApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';
import Button from '../components/Button.jsx';
import AuthShell from './AuthShell.jsx';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return setErr('Use at least 8 characters with a letter and a number');
    if (password !== confirm) return setErr('Passwords don’t match');
    setLoading(true);
    try {
      await authApi.reset(token, { password });
      toast.success('Password updated. Please log in.');
      navigate('/login', { replace: true });
    } catch (e2) {
      setErr(getErrorMessage(e2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell headline="Pick a fresh password." sub="Make it something you haven’t used elsewhere.">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>New password</h1>
        {err && <div className="alert" role="alert">{err}</div>}
        <div className="field">
          <label htmlFor="np">New password</label>
          <input id="np" type="password" className="input" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="cp">Confirm password</label>
          <input id="cp" type="password" className="input" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <Button type="submit" size="lg" block loading={loading}>Save new password</Button>
        <p style={{ marginTop: '1.2rem' }}><Link to="/login" style={{ fontWeight: 700, textDecoration: 'underline' }}>Back to log in</Link></p>
      </form>
    </AuthShell>
  );
}
