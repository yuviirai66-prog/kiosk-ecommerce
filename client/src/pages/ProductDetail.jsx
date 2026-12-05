import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { productApi } from '../services/endpoints';
import { getErrorMessage } from '../services/api';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { inr, productImage, dateShort, imgFallback } from '../utils/format.js';
import Button from '../components/Button.jsx';
import Stars from '../components/Stars.jsx';
import { Loader } from '../components/Loader.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Reveal from '../components/Reveal.jsx';
import { HeartIcon, MinusIcon, PlusIcon, StarShape, TruckIcon } from '../components/Icons.jsx';

export default function ProductDetail() {
  const { id } = useParams();
  const { add, busy } = useCart();
  const { ids, toggle } = useWishlist();
  const { user } = useAuth();
  const toast = useToast();
  const [p, setP] = useState(null);
  const [loading, setLoading] = useState(true);
  const [missing, setMissing] = useState(false);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [variant, setVariant] = useState({});
  const [tab, setTab] = useState('about');
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [zoom, setZoom] = useState({ x: 50, y: 50, on: false });

  const load = () =>
    productApi
      .get(id)
      .then((d) => {
        setP(d.product || d);
        setMissing(false);
      })
      .catch(() => setMissing(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    setImg(0);
    setQty(1);
    setVariant({});
    load();
    productApi.reviews(id).then((r) => setReviews(Array.isArray(r) ? r : r.reviews || [])).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) return <Loader />;
  if (missing || !p)
    return (
      <div className="page container section-pad">
        <EmptyState face="🧐" title="We couldn’t find that product" text="It may have been removed." actionTo="/products" actionLabel="Back to shop" />
      </div>
    );

  const out = p.stock <= 0;
  const off = p.mrp > p.price ? Math.round(((p.mrp - p.price) / p.mrp) * 100) : 0;
  const images = p.images && p.images.length ? p.images : [null];
  const liked = ids.has(p._id);

  const addToCart = () => {
    const missingOpt = (p.variants || []).find((v) => !variant[v.name]);
    if (missingOpt) return toast.error(`Please choose a ${missingOpt.name.toLowerCase()}`);
    add(p._id, qty, variant);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (comment.trim().length < 3) return toast.error('Write a short comment first');
    setPosting(true);
    try {
      await productApi.addReview(p._id, { rating, comment });
      toast.success('Thanks for your review!');
      setComment('');
      setRating(5);
      const r = await productApi.reviews(p._id);
      setReviews(Array.isArray(r) ? r : r.reviews || []);
      load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPosting(false);
    }
  };

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100, on: true });
  };

  return (
    <div className="page container">
      <div className="detail">
        <Reveal anim="left">
          <div className="gallery-main" onMouseMove={onMove} onMouseLeave={() => setZoom({ ...zoom, on: false })}>
            <img
              src={productImage(p, img)}
              alt={p.name}
              onError={(e) => imgFallback(e, p.name)}
              style={zoom.on ? { transform: 'scale(1.8)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
          </div>
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((_, i) => (
                <button key={i} className={`thumb ${i === img ? 'on' : ''}`} onClick={() => setImg(i)} aria-label={`Show image ${i + 1}`}>
                  <img src={productImage(p, i)} alt="" />
                </button>
              ))}
            </div>
          )}
        </Reveal>

        <Reveal anim="right" className="detail-info">
          <Link to={`/products?category=${p.category?._id || ''}`} className="hand">{p.category?.name || 'Goods'}</Link>
          <h1>{p.name}</h1>
          <Stars value={p.ratingAvg || 0} count={p.ratingCount || 0} />
          <div className="row" style={{ margin: '1rem 0' }}>
            <span className="detail-price">{inr(p.price)}</span>
            {off > 0 && (
              <>
                <span className="mrp" style={{ fontSize: '1.2rem' }}>{inr(p.mrp)}</span>
                <span className="pill" style={{ background: 'var(--butter)' }}>{off}% off</span>
              </>
            )}
          </div>
          <p className="muted" style={{ marginBottom: '1.4rem' }}>{(p.description || '').slice(0, 180)}{(p.description || '').length > 180 ? '…' : ''}</p>

          {(p.variants || []).map((v) => (
            <div key={v.name} style={{ marginBottom: '1.1rem' }}>
              <b>{v.name}{variant[v.name] ? `: ${variant[v.name]}` : ''}</b>
              <div className="chip-list" style={{ marginTop: '.5rem' }}>
                {v.options.map((o) => (
                  <button key={o} className={`chip ${variant[v.name] === o ? 'on' : ''}`} onClick={() => setVariant({ ...variant, [v.name]: o })}>{o}</button>
                ))}
              </div>
            </div>
          ))}

          <p style={{ fontWeight: 700, margin: '0 0 1rem' }}>
            {out ? <span style={{ color: 'var(--tomato)' }}>Sold out</span> : p.stock <= 5 ? <span style={{ color: 'var(--tomato)' }}>Hurry, only {p.stock} left</span> : 'In stock'}
          </p>

          <div className="row" style={{ marginBottom: '1.4rem' }}>
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="Decrease quantity"><MinusIcon /></button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(p.stock, qty + 1))} disabled={out || qty >= p.stock} aria-label="Increase quantity"><PlusIcon /></button>
            </div>
            <Button size="lg" disabled={out} loading={busy} onClick={addToCart}>Add to cart</Button>
            <button className={`icon-btn heart ${liked ? 'on' : ''}`} onClick={() => toggle(p._id)} aria-label="Toggle wishlist"><HeartIcon /></button>
          </div>
          <div className="box row" style={{ gap: '.8rem' }}>
            <TruckIcon width="26" height="26" />
            <span>Free delivery on orders above ₹999. Dispatch within 48 hours.</span>
          </div>
        </Reveal>
      </div>

      <div className="tabs">
        <button className={`tab ${tab === 'about' ? 'on' : ''}`} onClick={() => setTab('about')}>About this item</button>
        <button className={`tab ${tab === 'reviews' ? 'on' : ''}`} onClick={() => setTab('reviews')}>Reviews ({reviews.length})</button>
      </div>

      {tab === 'about' ? (
        <p style={{ whiteSpace: 'pre-line', paddingBottom: '3rem' }}>{p.description}</p>
      ) : (
        <div className="two-col" style={{ paddingBottom: '3rem' }}>
          <div>
            {reviews.length === 0 && <EmptyState face="✍️" title="No reviews yet" text="Bought this? Be the first to tell others what you think." />}
            {reviews.map((r) => (
              <Reveal key={r._id} className="review">
                <div className="row between">
                  <b>{r.user?.name || 'Customer'}</b>
                  <small className="muted">{dateShort(r.createdAt)}</small>
                </div>
                <Stars value={r.rating} />
                <p style={{ marginTop: '.4rem' }}>{r.comment}</p>
              </Reveal>
            ))}
          </div>
          <form className="box" onSubmit={submitReview}>
            <h3 style={{ marginBottom: '.8rem' }}>Write a review</h3>
            {user ? (
              <>
                <div className="star-pick" style={{ marginBottom: '.8rem' }}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}>
                      <StarShape style={{ color: n <= rating ? 'var(--tomato)' : 'rgba(18,48,31,.2)' }} />
                    </button>
                  ))}
                </div>
                <div className="field">
                  <textarea className="textarea" placeholder="What did you like or dislike?" value={comment} onChange={(e) => setComment(e.target.value)} />
                </div>
                <Button type="submit" loading={posting}>Post review</Button>
              </>
            ) : (
              <p><Link to="/login" state={{ from: `/products/${p._id}` }} style={{ textDecoration: 'underline', fontWeight: 700 }}>Log in</Link> to share your thoughts.</p>
            )}
          </form>
        </div>
      )}
    </div>
  );
}
