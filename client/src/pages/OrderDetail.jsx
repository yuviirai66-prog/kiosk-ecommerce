import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext.jsx';
import { dateTime, inr, productImage } from '../utils/format.js';
import OrderTimeline from '../components/OrderTimeline.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Button from '../components/Button.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { ConfirmModal } from '../components/Modal.jsx';
import { Loader } from '../components/Loader.jsx';

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    orderApi.get(id).then((d) => setOrder(d.order || d)).catch(() => setOrder(false));
  }, [id]);

  if (order === null) return <Loader />;
  if (order === false)
    return (
      <div className="page container section-pad">
        <EmptyState face="🧐" title="Order not found" text="It doesn’t exist, or it belongs to another account." actionTo="/orders" actionLabel="Back to my orders" />
      </div>
    );

  const cancel = async () => {
    setBusy(true);
    try {
      const d = await orderApi.cancel(order._id);
      setOrder(d.order || d);
      toast.success('Order cancelled');
      setConfirm(false);
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const a = order.addressSnapshot || {};
  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);

  return (
    <div className="page container" style={{ padding: '2.5rem 0 4rem' }}>
      <Link to="/orders" className="muted" style={{ fontWeight: 700 }}>‹ All orders</Link>
      <div className="row between" style={{ margin: '.6rem 0 1rem' }}>
        <h1 style={{ fontSize: 'clamp(2rem,5vw,3.2rem)' }}>Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}</h1>
        <StatusBadge status={order.orderStatus} />
      </div>
      <div className="box"><OrderTimeline status={order.orderStatus} /></div>

      <div className="two-col" style={{ marginTop: '1.6rem' }}>
        <div className="box">
          <h3 style={{ marginBottom: '1rem' }}>Items</h3>
          {order.items.map((it, i) => (
            <div key={i} className="row" style={{ flexWrap: 'nowrap', marginBottom: '1rem' }}>
              <img src={it.image || productImage({ name: it.name })} alt="" style={{ width: 64, height: 64, borderRadius: 12, border: '2px solid var(--ink)', objectFit: 'cover' }} />
              <div style={{ flex: 1 }}>
                <b>{it.name}</b>
                <div className="muted" style={{ fontSize: '.9rem' }}>
                  Qty {it.quantity}{it.variant && Object.keys(it.variant).length ? ` · ${Object.entries(it.variant).map(([k, v]) => `${k}: ${v}`).join(', ')}` : ''}
                </div>
              </div>
              <b>{inr(it.price * it.quantity)}</b>
            </div>
          ))}
        </div>
        <div className="stack">
          <div className="box">
            <h3 style={{ marginBottom: '.6rem' }}>Delivering to</h3>
            <b>{a.fullName}</b>
            <p className="muted">{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}</p>
            <p className="muted">Phone {a.phone}</p>
          </div>
          <div className="box">
            <h3 style={{ marginBottom: '.6rem' }}>Payment</h3>
            <div className="line row between"><span>Subtotal</span><b>{inr(order.totals?.subtotal)}</b></div>
            <div className="line row between"><span>Shipping</span><b>{order.totals?.shipping ? inr(order.totals.shipping) : 'Free'}</b></div>
            <div className="line row between"><span>Tax</span><b>{inr(order.totals?.tax)}</b></div>
            <div className="row between" style={{ borderTop: '2px dashed var(--ink)', paddingTop: '.6rem', marginTop: '.4rem' }}>
              <b>Total</b><span className="price">{inr(order.totals?.total)}</span>
            </div>
            <p style={{ marginTop: '.6rem' }}>
              <span className={`pill st-${order.paymentStatus}`}>{order.paymentStatus}</span>{' '}
              <small className="muted">via {String(order.paymentMethod || '').replace('_', ' ')} (demo)</small>
            </p>
            <small className="muted">Placed {dateTime(order.createdAt)}</small>
          </div>
          {canCancel && <Button variant="danger" block onClick={() => setConfirm(true)}>Cancel this order</Button>}
        </div>
      </div>

      {confirm && (
        <ConfirmModal
          title="Cancel this order?"
          message="Stock will be returned to the shop. This can’t be undone."
          confirmLabel="Yes, cancel order"
          loading={busy}
          onClose={() => setConfirm(false)}
          onConfirm={cancel}
        />
      )}
    </div>
  );
}
