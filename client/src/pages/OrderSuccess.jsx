import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { orderApi } from '../services/endpoints';
import { inr } from '../utils/format.js';
import { LinkButton } from '../components/Button.jsx';
import { Loader } from '../components/Loader.jsx';

const COLORS = ['#FFD23F', '#E23D25', '#BFE3C0', '#F7B7A3', '#12301F'];

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderApi.get(id).then((d) => setOrder(d.order || d)).catch(() => setOrder(false));
  }, [id]);

  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }).map((_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 1.2,
        dur: 2.6 + Math.random() * 2,
        color: COLORS[i % COLORS.length],
        round: i % 3 === 0,
      })),
    []
  );

  if (order === null) return <Loader />;

  return (
    <div className="page container success">
      {pieces.map((p, i) => (
        <span key={i} className="confetti" style={{ left: `${p.left}%`, animationDelay: `${p.delay}s`, animationDuration: `${p.dur}s`, background: p.color, borderRadius: p.round ? '50%' : '3px' }} />
      ))}
      <svg className="check-svg" viewBox="0 0 140 140" aria-hidden="true">
        <circle cx="70" cy="70" r="62" />
        <path d="M42 72 L62 92 L100 50" />
      </svg>
      <h1 style={{ fontSize: 'clamp(2.4rem,6vw,4.4rem)', margin: '1rem 0' }}>Order placed!</h1>
      {order ? (
        <>
          <p style={{ margin: '0 auto 1.6rem' }}>
            Thank you. Your order <b>#{order.orderNumber || order._id.slice(-6).toUpperCase()}</b> for <b>{inr(order.totals?.total)}</b> is confirmed
            and payment shows as <b>{order.paymentStatus}</b>.
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <LinkButton to={`/orders/${order._id}`}>Track this order</LinkButton>
            <LinkButton to="/products" variant="secondary">Keep shopping</LinkButton>
          </div>
        </>
      ) : (
        <LinkButton to="/orders">See my orders</LinkButton>
      )}
    </div>
  );
}
