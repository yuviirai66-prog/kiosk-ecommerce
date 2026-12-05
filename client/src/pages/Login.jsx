import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../services/api';
import { validateEmail } from '../utils/format.js';
import Button from '../components/Button.jsx';
import AuthShell from './AuthShell.jsx';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (!validateEmail(f.email)) er.email = 'Enter a valid email address';
    if (!f.password) er.password = 'Enter your password';
    setErrors(er);
    setServerError('');
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const user = await login(f.email.trim(), f.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(location.state?.from || (user.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell headline="Good to see you again." sub="Log in to see your cart, wishlist and orders.">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>Log in</h1>
        <p className="muted" style={{ marginBottom: '1.4rem' }}>New here? <Link to="/register" style={{ fontWeight: 700, textDecoration: 'underline' }}>Create an account</Link></p>
        {serverError && <div className="alert" role="alert">{serverError}</div>}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="email" className={`input ${errors.email ? 'invalid' : ''}`} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" className={`input ${errors.password ? 'invalid' : ''}`} value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>
        <div style={{ marginBottom: '1.2rem' }}><Link to="/forgot-password" style={{ fontWeight: 600, textDecoration: 'underline' }}>Forgot your password?</Link></div>
        <Button type="submit" size="lg" block loading={loading}>Log in</Button>
      </form>
    </AuthShell>
  );
}
