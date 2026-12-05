import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { dateShort, inr, productImage } from '../utils/format.js';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Pagination from '../components/Pagination.jsx';
import Reveal from '../components/Reveal.jsx';
import { Loader } from '../components/Loader.jsx';

const FILTERS = ['All', 'Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function MyOrders() {
  const [data, setData] = useState({ orders: [], pages: 1 });
  const [status, setStatus] = useState('All');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    orderApi
      .mine({ page, limit: 6, status: status === 'All' ? undefined : status })
      .then(setData)
      .catch((e) => setError(getErrorMessage(e)))
      .finally(() => setLoading(false));
  }, [status, page]);

  return (
    <div className="page container" style={{ padding: '2.5rem 0 4rem' }}>
      <span className="hand">your history</span>
      <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.6rem)', marginBottom: '1.3rem' }}>My orders</h1>
      <div className="chip-list" style={{ marginBottom: '1.6rem' }}>
        {FILTERS.map((f) => (
          <button key={f} className={`chip ${status === f ? 'on' : ''}`} onClick={() => { setStatus(f); setPage(1); }}>{f}</button>
        ))}
      </div>
      {error && <div className="alert">{error}</div>}
      {loading ? (
        <Loader />
      ) : data.orders.length === 0 ? (
        <EmptyState face="📦" title="No orders here yet" text={status === 'All' ? 'When you place an order it will show up here.' : `You have no ${status.toLowerCase()} orders.`} actionTo="/products" actionLabel="Start shopping" />
      ) : (
        data.orders.map((o, i) => (
          <Reveal key={o._id} delay={i * 60}>
            <Link to={`/orders/${o._id}`} className="order-card">
              <div>
                <div className="row">
                  <b style={{ fontFamily: 'var(--f-display)', fontSize: '1.2rem' }}>#{o.orderNumber || o._id.slice(-6).toUpperCase()}</b>
                  <StatusBadge status={o.orderStatus} />
                </div>
                <div className="muted">Placed on {dateShort(o.createdAt)}</div>
                <div className="thumb-row">
                  {o.items.slice(0, 5).map((it, k) => <img key={k} src={it.image || productImage({ name: it.name })} alt={it.name} />)}
                  {o.items.length > 5 && <span className="pill">+{o.items.length - 5}</span>}
                </div>
              </div>
              <div className="right">
                <div className="price">{inr(o.totals?.total)}</div>
                <span className={`pill st-${o.paymentStatus}`}>Payment {o.paymentStatus}</span>
              </div>
            </Link>
          </Reveal>
        ))
      )}
      <Pagination page={page} pages={data.pages} onChange={setPage} />
    </div>
  );
}
