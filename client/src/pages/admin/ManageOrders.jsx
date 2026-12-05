import { useEffect, useState } from 'react';
import { orderApi } from '../../services/endpoints';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext.jsx';
import { dateShort, inr } from '../../utils/format.js';
import Button from '../../components/Button.jsx';
import Modal from '../../components/Modal.jsx';
import Pagination from '../../components/Pagination.jsx';
import StatusBadge from '../../components/StatusBadge.jsx';
import EmptyState from '../../components/EmptyState.jsx';
import { Loader } from '../../components/Loader.jsx';

const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function ManageOrders() {
  const toast = useToast();
  const [data, setData] = useState({ orders: [], pages: 1 });
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState(null);
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    orderApi.all({ page, limit: 8, status: status === 'All' ? undefined : status }).then(setData).catch((e) => toast.error(getErrorMessage(e))).finally(() => setLoading(false));
  };
  useEffect(load, [page, status]); // eslint-disable-line

  const open = (o) => { setView(o); setNext(o.orderStatus); };

  const update = async () => {
    setBusy(true);
    try {
      await orderApi.updateStatus(view._id, next);
      toast.success(`Order marked as ${next}`);
      setView(null);
      load();
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const a = view?.addressSnapshot || {};

  return (
    <>
      <div className="admin-bar">
        <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Orders</h1>
        <select className="select" style={{ width: 'auto' }} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="Filter by status">
          {['All', ...STATUSES].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {loading ? <Loader /> : data.orders.length === 0 ? (
        <EmptyState face="📭" title="No orders to show" text="Orders will appear here as customers check out." />
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {data.orders.map((o) => (
                <tr key={o._id}>
                  <td><b>#{o.orderNumber || o._id.slice(-6).toUpperCase()}</b></td>
                  <td>{o.user?.name || 'Customer'}</td>
                  <td>{dateShort(o.createdAt)}</td>
                  <td>{inr(o.totals?.total)}</td>
                  <td><span className={`pill st-${o.paymentStatus}`}>{o.paymentStatus}</span></td>
                  <td><StatusBadge status={o.orderStatus} /></td>
                  <td><Button size="sm" variant="secondary" onClick={() => open(o)}>Manage</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} pages={data.pages} onChange={setPage} />

      {view && (
        <Modal title={`Order #${view.orderNumber || view._id.slice(-6).toUpperCase()}`} onClose={() => setView(null)}>
          <p><b>{a.fullName}</b> · {a.phone}</p>
          <p className="muted" style={{ marginBottom: '1rem' }}>{a.line1}{a.line2 ? `, ${a.line2}` : ''}, {a.city}, {a.state} {a.pincode}</p>
          {view.items.map((it, i) => (
            <div key={i} className="row between" style={{ marginBottom: '.3rem' }}>
              <span>{it.quantity} × {it.name}</span><b>{inr(it.price * it.quantity)}</b>
            </div>
          ))}
          <div className="row between" style={{ borderTop: '2px dashed var(--ink)', paddingTop: '.5rem', margin: '.8rem 0 1.2rem' }}>
            <b>Total</b><b>{inr(view.totals?.total)}</b>
          </div>
          <div className="field">
            <label htmlFor="ns">Update status</label>
            <select id="ns" className="select" value={next} onChange={(e) => setNext(e.target.value)}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setView(null)}>Close</Button>
            <Button onClick={update} loading={busy} disabled={next === view.orderStatus}>Save status</Button>
          </div>
        </Modal>
      )}
    </>
  );
}
