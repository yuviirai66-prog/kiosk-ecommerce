import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { addressApi, orderApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { calcTotals, inr, productImage } from '../utils/format.js';
import Button from '../components/Button.jsx';
import AddressForm from '../components/AddressForm.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { Loader } from '../components/Loader.jsx';

const METHODS = [
  ['mock_card', 'Demo card', 'A pretend card payment. No real card details are ever collected.'],
  ['mock_upi', 'Demo UPI', 'A pretend UPI payment for testing the flow.'],
  ['cod', 'Cash on delivery', 'Pay when the order arrives.'],
];

export default function Checkout() {
  const { cart, refresh } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addressId, setAddressId] = useState('');
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState(1);
  const [method, setMethod] = useState('mock_card');
  const [outcome, setOutcome] = useState('success');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const t = calcTotals(cart.subtotal);

  const loadAddresses = async (selectLast) => {
    const list = await addressApi.list();
    const arr = Array.isArray(list) ? list : list.addresses || [];
    setAddresses(arr);
    if (arr.length) setAddressId((cur) => (selectLast ? arr[arr.length - 1]._id : cur || arr[0]._id));
    setAdding(arr.length === 0);
  };

  useEffect(() => {
    loadAddresses().catch(() => {}).finally(() => setLoading(false));
  }, []);

  const saveAddress = async (form) => {
    setSaving(true);
    try {
      await addressApi.create(form);
      await loadAddresses(true);
      setAdding(false);
      toast.success('Address saved');
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const place = async () => {
    setPlacing(true);
    setError('');
    try {
      const d = await orderApi.create({ addressId, paymentMethod: method, paymentOutcome: method === 'cod' ? 'success' : outcome });
      await refresh();
      navigate(`/order-success/${(d.order || d)._id}`, { replace: true });
    } catch (e) {
      setError(getErrorMessage(e));
      toast.error(getErrorMessage(e));
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <Loader />;
  if (cart.items.length === 0)
    return (
      <div className="page container section-pad">
        <EmptyState face="🛒" title="Nothing to check out" text="Your cart is empty right now." actionTo="/products" actionLabel="Browse the shop" />
      </div>
    );

  return (
    <div className="page container" style={{ padding: '2.5rem 0 4rem' }}>
      <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.4rem)', marginBottom: '1.2rem' }}>Checkout</h1>
      <div className="steps">
        <span className={`step ${step === 1 ? 'on' : 'done'}`}>1. Delivery address</span>
        <span className={`step ${step === 2 ? 'on' : ''}`}>2. Payment</span>
      </div>

      <div className="two-col">
        <div>
          {step === 1 && (
            <div className="box">
              <h3 style={{ marginBottom: '1rem' }}>Where should we send it?</h3>
              {addresses.map((a) => (
                <label key={a._id} className={`choice ${addressId === a._id ? 'on' : ''}`}>
                  <input type="radio" name="addr" checked={addressId === a._id} onChange={() => setAddressId(a._id)} />
                  <b>{a.fullName}</b> · {a.phone}
                  <div className="muted" style={{ marginLeft: '1.7rem' }}>{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}</div>
                </label>
              ))}
              {adding ? (
                <AddressForm onSubmit={saveAddress} saving={saving} onCancel={addresses.length ? () => setAdding(false) : undefined} />
              ) : (
                <div className="row" style={{ marginTop: '1rem' }}>
                  <Button variant="secondary" onClick={() => setAdding(true)}>Add a new address</Button>
                  <Button disabled={!addressId} onClick={() => setStep(2)}>Continue to payment</Button>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="box">
              <h3 style={{ marginBottom: '1rem' }}>How would you like to pay?</h3>
              <div className="demo-note">Demo mode: this is a simulated payment for a college project. Please never type a real card number.</div>
              {METHODS.map(([v, l, d]) => (
                <label key={v} className={`choice ${method === v ? 'on' : ''}`}>
                  <input type="radio" name="pay" checked={method === v} onChange={() => setMethod(v)} />
                  <b>{l}</b>
                  <div className="muted" style={{ marginLeft: '1.7rem' }}>{d}</div>
                </label>
              ))}
              {method !== 'cod' && (
                <div className="field" style={{ marginTop: '1rem' }}>
                  <label htmlFor="outcome">Simulate this result</label>
                  <select id="outcome" className="select" value={outcome} onChange={(e) => setOutcome(e.target.value)}>
                    <option value="success">Payment succeeds</option>
                    <option value="failure">Payment fails (to test the error flow)</option>
                  </select>
                </div>
              )}
              {error && <div className="alert">{error}</div>}
              <div className="row" style={{ marginTop: '1rem' }}>
                <Button variant="secondary" onClick={() => setStep(1)}>Back</Button>
                <Button size="lg" loading={placing} onClick={place}>Pay {inr(t.total)} and place order</Button>
              </div>
            </div>
          )}
        </div>

        <aside className="summary">
          <h3 style={{ marginBottom: '1rem' }}>In your order</h3>
          {cart.items.map((it) => (
            <div key={it._id} className="row" style={{ flexWrap: 'nowrap', marginBottom: '.7rem' }}>
              <img src={productImage(it.product)} alt="" style={{ width: 52, height: 52, borderRadius: 10, border: '2px solid var(--ink)', objectFit: 'cover' }} />
              <div style={{ flex: 1, lineHeight: 1.25 }}>
                <b>{it.product.name}</b>
                <div className="muted" style={{ fontSize: '.85rem' }}>Qty {it.quantity}</div>
              </div>
              <b>{inr(it.product.price * it.quantity)}</b>
            </div>
          ))}
          <div className="line" style={{ marginTop: '1rem' }}><span>Subtotal</span><b>{inr(t.subtotal)}</b></div>
          <div className="line"><span>Shipping</span><b>{t.shipping === 0 ? 'Free' : inr(t.shipping)}</b></div>
          <div className="line"><span>Tax (5%)</span><b>{inr(t.tax)}</b></div>
          <div className="line total"><span>Total</span><span>{inr(t.total)}</span></div>
        </aside>
      </div>
    </div>
  );
}
