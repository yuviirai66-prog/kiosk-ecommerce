import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '../../services/endpoints';
import { getErrorMessage } from '../../services/api';
import { dateShort, inr } from '../../utils/format.js';
import useCountUp from '../../hooks/useCountUp.js';
import StatusBadge from '../../components/StatusBadge.jsx';
import { Loader } from '../../components/Loader.jsx';

function Stat({ label, end, money }) {
  const [ref, v] = useCountUp(end || 0);
  return (
    <div className="stat" ref={ref}>
      <span>{label}</span>
      <b>{money ? inr(v) : v}</b>
    </div>
  );
}

const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Dashboard() {
  const [s, setS] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    adminApi.stats().then(setS).catch((e) => setErr(getErrorMessage(e)));
  }, []);

  if (err) return <div className="alert">{err}</div>;
  if (!s) return <Loader />;
  const by = s.ordersByStatus || {};
  const maxBar = Math.max(1, ...STATUSES.map((k) => by[k] || 0));

  return (
    <>
      <span className="hand">store overview</span>
      <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>Dashboard</h1>
      <div className="stat-grid">
        <Stat label="Sales (excluding cancelled)" end={s.totalSales} money />
        <Stat label="Orders" end={s.totalOrders} />
        <Stat label="Customers" end={s.totalUsers} />
        <Stat label="Products" end={s.totalProducts} />
      </div>

      <div className="two-col">
        <div className="box">
          <h3>Orders by status</h3>
          <div className="bars">
            {STATUSES.map((k, i) => (
              <div className="bar-col" key={k}>
                <span>{by[k] || 0}</span>
                <div className="bar" style={{ height: `${((by[k] || 0) / maxBar) * 100}%`, minHeight: 6, animationDelay: `${i * 100}ms`, background: k === 'Cancelled' ? 'var(--ink)' : k === 'Delivered' ? 'var(--mint)' : k === 'Placed' ? 'var(--butter)' : 'var(--tomato)' }} />
                <span>{k}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="box">
          <h3 style={{ marginBottom: '.8rem' }}>Running low</h3>
          {(s.lowStock || []).length === 0 ? <p className="muted">All products are well stocked.</p> : (
            s.lowStock.map((p) => (
              <div key={p._id} className="row between" style={{ marginBottom: '.5rem' }}>
                <Link to={`/products/${p._id}`} style={{ fontWeight: 600 }}>{p.name}</Link>
                <span className={`pill ${p.stock === 0 ? 'st-Cancelled' : 'st-Placed'}`}>{p.stock} left</span>
              </div>
            ))
          )}
        </div>
      </div>

      <h3 style={{ margin: '2rem 0 .8rem' }}>Recent orders</h3>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            {(s.recentOrders || []).length === 0 && <tr><td colSpan="5" className="muted">No orders yet.</td></tr>}
            {(s.recentOrders || []).map((o) => (
              <tr key={o._id}>
                <td>#{o.orderNumber || o._id.slice(-6).toUpperCase()}</td>
                <td>{o.user?.name || 'Customer'}</td>
                <td>{dateShort(o.createdAt)}</td>
                <td>{inr(o.totals?.total)}</td>
                <td><StatusBadge status={o.orderStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
