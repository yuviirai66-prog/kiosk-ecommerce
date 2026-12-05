import { useState } from 'react';
import Button from './Button.jsx';

const EMPTY = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' };

export default function AddressForm({ initial, onSubmit, onCancel, saving }) {
  const [f, setF] = useState({ ...EMPTY, ...(initial || {}) });
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    const er = {};
    if (f.fullName.trim().length < 2) er.fullName = 'Enter the receiver’s name';
    if (!/^\d{10}$/.test(f.phone)) er.phone = 'Phone must be 10 digits';
    if (f.line1.trim().length < 5) er.line1 = 'Enter a full street address';
    if (!f.city.trim()) er.city = 'City is required';
    if (!f.state.trim()) er.state = 'State is required';
    if (!/^\d{6}$/.test(f.pincode)) er.pincode = 'Pincode must be 6 digits';
    setErrors(er);
    if (Object.keys(er).length === 0) onSubmit(f);
  };

  const Field = ({ k, label, ...p }) => (
    <div className="field">
      <label htmlFor={`a-${k}`}>{label}</label>
      <input id={`a-${k}`} className={`input ${errors[k] ? 'invalid' : ''}`} value={f[k]} onChange={set(k)} {...p} />
      {errors[k] && <span className="field-error">{errors[k]}</span>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate>
      <div className="form-grid">
        {Field({ k: 'fullName', label: 'Full name' })}
        {Field({ k: 'phone', label: 'Phone', inputMode: 'numeric', maxLength: 10 })}
      </div>
      {Field({ k: 'line1', label: 'Address line 1' })}
      {Field({ k: 'line2', label: 'Address line 2 (optional)' })}
      <div className="form-grid">
        {Field({ k: 'city', label: 'City' })}
        {Field({ k: 'state', label: 'State' })}
      </div>
      {Field({ k: 'pincode', label: 'Pincode', inputMode: 'numeric', maxLength: 6 })}
      <div className="modal-actions">
        {onCancel && <Button variant="secondary" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={saving}>Save address</Button>
      </div>
    </form>
  );
}
