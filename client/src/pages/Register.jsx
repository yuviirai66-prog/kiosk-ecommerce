import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { getErrorMessage } from '../services/api';
import { validateEmail } from '../utils/format.js';
import Button from '../components/Button.jsx';
import AuthShell from './AuthShell.jsx';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (f.name.trim().length < 2) er.name = 'Tell us your name';
    if (!validateEmail(f.email)) er.email = 'Enter a valid email address';
    if (f.password.length < 8) er.password = 'Use at least 8 characters';
    else if (!/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) er.password = 'Include a letter and a number';
    if (f.confirm !== f.password) er.confirm = 'Passwords don’t match';
    setErrors(er);
    setServerError('');
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const user = await register({ name: f.name.trim(), email: f.email.trim(), password: f.password });
      toast.success(`Account created. Welcome, ${user.name.split(' ')[0]}!`);
      navigate(location.state?.from || '/', { replace: true });
    } catch (err) {
      setServerError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const Field = (k, label, type = 'text', ac) => (
    <div className="field">
      <label htmlFor={k}>{label}</label>
      <input id={k} type={type} autoComplete={ac} className={`input ${errors[k] ? 'invalid' : ''}`} value={f[k]} onChange={set(k)} />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </div>
  );

  return (
    <AuthShell headline="Make an account, make a wishlist." sub="Save favourites, keep your cart across devices and track every order.">
      <form className="auth-card" onSubmit={submit} noValidate>
        <h1>Create account</h1>
        <p className="muted" style={{ marginBottom: '1.4rem' }}>Already registered? <Link to="/login" style={{ fontWeight: 700, textDecoration: 'underline' }}>Log in</Link></p>
        {serverError && <div className="alert" role="alert">{serverError}</div>}
        {Field('name', 'Full name', 'text', 'name')}
        {Field('email', 'Email', 'email', 'email')}
        {Field('password', 'Password', 'password', 'new-password')}
        {Field('confirm', 'Confirm password', 'password', 'new-password')}
        <Button type="submit" size="lg" block loading={loading}>Create my account</Button>
      </form>
    </AuthShell>
  );
}
