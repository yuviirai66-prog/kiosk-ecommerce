import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { calcTotals, FREE_SHIPPING_AT, inr, productImage } from '../utils/format.js';
import Button, { LinkButton } from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { ConfirmModal } from '../components/Modal.jsx';
import { MinusIcon, PlusIcon, TrashIcon } from '../components/Icons.jsx';

export default function Cart() {
  const { cart, setQty, remove, clear, busy } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [confirmClear, setConfirmClear] = useState(false);
  const t = calcTotals(cart.subtotal);
  const progress = Math.min(100, (cart.subtotal / FREE_SHIPPING_AT) * 100);

  if (!user)
    return (
      <div className="page container section-pad">
        <EmptyState face="🔐" title="Log in to see your cart" text="Your cart is saved to your account, so it follows you across devices." actionTo="/login" actionLabel="Log in" />
      </div>
    );

  if (cart.items.length === 0)
    return (
      <div className="page container section-pad">
        <EmptyState face="🛒" title="Your cart is empty" text="Add a few things you like and they will show up here." actionTo="/products" actionLabel="Browse the shop" />
      </div>
    );

  return (
    <div className="page container">
      <div className="cart-grid">
        <section>
          <div className="row between" style={{ marginBottom: '1.5rem' }}>
            <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.4rem)' }}>Your cart</h1>
            <Button variant="secondary" size="sm" onClick={() => setConfirmClear(true)}>Empty cart</Button>
          </div>
          {cart.items.map((it, i) => (
            <div className="cart-item" key={it._id} style={{ animationDelay: `${i * 70}ms` }}>
              <img src={productImage(it.product)} alt={it.product.name} />
              <div>
                <Link to={`/products/${it.product._id}`} style={{ fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: '1.2rem' }}>{it.product.name}</Link>
                {it.variant && Object.keys(it.variant).length > 0 && (
                  <div className="muted" style={{ fontSize: '.9rem' }}>{Object.entries(it.variant).map(([k, v]) => `${k}: ${v}`).join(', ')}</div>
                )}
                <div className="price" style={{ margin: '.3rem 0 .6rem' }}>{inr(it.product.price)}</div>
                <div className="qty">
                  <button onClick={() => setQty(it._id, it.quantity - 1)} disabled={busy || it.quantity <= 1} aria-label="Decrease quantity"><MinusIcon /></button>
                  <span>{it.quantity}</span>
                  <button onClick={() => setQty(it._id, it.quantity + 1)} disabled={busy || it.quantity >= it.product.stock} aria-label="Increase quantity"><PlusIcon /></button>
                </div>
              </div>
              <div className="right">
                <div className="price">{inr(it.product.price * it.quantity)}</div>
                <Button variant="ghost" size="sm" onClick={() => remove(it._id)} aria-label={`Remove ${it.product.name}`}><TrashIcon width="18" height="18" /> Remove</Button>
              </div>
            </div>
          ))}
        </section>

        <aside className="summary">
          <h3 style={{ marginBottom: '.8rem' }}>Order summary</h3>
          {t.shipping > 0 ? (
            <p style={{ fontWeight: 600 }}>Add {inr(FREE_SHIPPING_AT - cart.subtotal)} more for free shipping</p>
          ) : (
            <p style={{ fontWeight: 600 }}>You’ve unlocked free shipping 🎉</p>
          )}
          <div className="free-bar"><i style={{ width: `${progress}%` }} /></div>
          <div className="line"><span>Subtotal</span><b>{inr(t.subtotal)}</b></div>
          <div className="line"><span>Shipping</span><b>{t.shipping === 0 ? 'Free' : inr(t.shipping)}</b></div>
          <div className="line"><span>Tax (5%)</span><b>{inr(t.tax)}</b></div>
          <div className="line total"><span>Total</span><span>{inr(t.total)}</span></div>
          <Button variant="dark" size="lg" block style={{ marginTop: '1.2rem' }} onClick={() => navigate('/checkout')}>Go to checkout</Button>
          <LinkButton to="/products" variant="secondary" block style={{ marginTop: '.8rem' }}>Keep shopping</LinkButton>
        </aside>
      </div>

      {confirmClear && (
        <ConfirmModal
          title="Empty your cart?"
          message="All items will be removed from your cart."
          confirmLabel="Empty cart"
          onClose={() => setConfirmClear(false)}
          onConfirm={async () => { await clear(); setConfirmClear(false); }}
        />
      )}
    </div>
  );
}
