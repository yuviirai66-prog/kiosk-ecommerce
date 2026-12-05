import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { validateEmail } from '../utils/format.js';
import Button from '../components/Button.jsx';
import AuthShell from './AuthShell.jsx';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    if (!validateEmail(email)) return setErr('Enter a valid email address');
    setLoading(true);
    try {
      const d = await authApi.forgot({ email: email.trim() });
      setMsg(d.message || 'If that email is registered, a reset link is on its way.');
    } catch (e2) {
      setErr(getErrorMessage(e2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell headline="Locked out? It happens." sub="We’ll send a link so you can pick a new password.">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>Reset password</h1>
        <p className="muted" style={{ marginBottom: '1.4rem' }}>Enter the email you registered with.</p>
        {err && <div className="alert" role="alert">{err}</div>}
        {msg && <div className="alert alert-ok">{msg}</div>}
        <div className="field">
          <label htmlFor="fp-email">Email</label>
          <input id="fp-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <Button type="submit" size="lg" block loading={loading}>Send reset link</Button>
        <p style={{ marginTop: '1.2rem' }}><Link to="/login" style={{ fontWeight: 700, textDecoration: 'underline' }}>Back to log in</Link></p>
      </form>
    </AuthShell>
  );
}
