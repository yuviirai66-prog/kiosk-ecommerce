import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { categoryApi, productApi } from '../services/endpoints';
import { inr, productImage } from '../utils/format.js';
import { LinkButton } from '../components/Button.jsx';
import Reveal from '../components/Reveal.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { ProductSkeletons } from '../components/Loader.jsx';
import { ArrowIcon, BoxIcon, ShieldIcon, SparkIcon, TagIcon, TruckIcon } from '../components/Icons.jsx';
import useCountUp from '../hooks/useCountUp.js';

const HEADLINE = ['Small', 'joys,', 'shipped', 'fast.'];
const MARQUEE = ['Free shipping above ₹999', 'Track every order', 'Cancel before it ships', 'Save favourites to your wishlist', 'New drops every week'];

function Stat({ end, label }) {
  const [ref, val] = useCountUp(end);
  return (
    <div ref={ref}>
      <b style={{ fontFamily: 'var(--f-display)', fontSize: '2.6rem' }}>{val}+</b>
      <div className="muted">{label}</div>
    </div>
  );
}

export default function Home() {
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([productApi.list({ limit: 8, sort: 'popular' }), categoryApi.list()])
      .then(([p, c]) => {
        setProducts(p.products || []);
        setTotal(p.total || 0);
        setCats(Array.isArray(c) ? c : c.categories || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const hero = products.slice(0, 3);

  return (
    <div className="page">
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="hand">fresh off the shelf</span>
            <h1>
              {HEADLINE.map((w, i) => (
                <span key={w} className="w" style={{ animationDelay: `${i * 120}ms`, marginRight: '.25em' }}>{w}</span>
              ))}
            </h1>
            <p className="lead">
              Kiosk is a small shop for everyday objects that are well made and fairly priced. Browse, save what you love, and check out in under a minute.
            </p>
            <div className="row">
              <LinkButton to="/products" size="lg">Start shopping <ArrowIcon width="20" height="20" /></LinkButton>
              <LinkButton to="/register" variant="secondary" size="lg">Create account</LinkButton>
            </div>
          </div>

          <div className="hero-art" aria-hidden={hero.length === 0}>
            <div className="hero-blob b1" />
            <div className="hero-blob b2" />
            <div className="hero-blob b3" />
            <div className="spin-badge">
              <svg viewBox="0 0 120 120">
                <defs><path id="circ" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
                <text fontFamily="Bricolage Grotesque" fontWeight="800" fontSize="13" fill="#12301F" letterSpacing="2">
                  <textPath href="#circ">FREE SHIPPING OVER ₹999 • FREE SHIPPING •</textPath>
                </text>
              </svg>
              <div className="core">free<br />ship</div>
            </div>
            {[0, 1, 2].map((i) => {
              const p = hero[i];
              return (
                <Link key={i} to={p ? `/products/${p._id}` : '/products'} className={`sticker-card s${i + 1}`}>
                  <img src={productImage(p || { name: ['K', 'S', 'M'][i] })} alt={p ? p.name : 'Featured product'} />
                  <p>{p ? p.name : 'Fresh stock arriving'}</p>
                  {p && <span className="pr">{inr(p.price)}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE, ...MARQUEE, ...MARQUEE].map((t, i) => (
            <span key={i}>{t}<SparkIcon /></span>
          ))}
        </div>
      </div>

      <section className="section-pad">
        <div className="container">
          <Reveal className="sec-head">
            <div>
              <span className="hand">pick an aisle</span>
              <h2>Shop by category</h2>
            </div>
            <LinkButton to="/products" variant="secondary" size="sm">See everything</LinkButton>
          </Reveal>
          {cats.length === 0 && !loading ? (
            <p className="muted">Categories will appear here once the store admin adds them.</p>
          ) : (
            <div className="cat-grid">
              {cats.map((c, i) => (
                <Reveal key={c._id} anim="tilt" delay={i * 80}>
                  <Link to={`/products?category=${c._id}`} className="cat-tile">
                    <h3>{c.name}</h3>
                    <span className="go"><ArrowIcon width="20" height="20" /></span>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-pad" style={{ background: 'var(--paper-2)', borderBlock: '2px solid var(--ink)' }}>
        <div className="container">
          <Reveal className="sec-head">
            <div>
              <span className="hand">people keep picking these</span>
              <h2>Popular right now</h2>
            </div>
            <LinkButton to="/products?sort=popular" variant="secondary" size="sm">View all</LinkButton>
          </Reveal>
          {loading ? (
            <ProductSkeletons n={4} />
          ) : products.length === 0 ? (
            <p className="muted">No products yet. Add some from the admin dashboard.</p>
          ) : (
            <div className="product-grid">
              {products.map((p, i) => (
                <Reveal key={p._id} anim="zoom" delay={(i % 4) * 90}>
                  <ProductCard product={p} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section-pad">
        <div className="container">
          <div className="perks">
            {[
              [TruckIcon, 'Free delivery', 'On every order above ₹999. Otherwise just ₹49.'],
              [ShieldIcon, 'Safe checkout', 'Passwords are hashed and payments are simulated.'],
              [BoxIcon, 'Live order tracking', 'Follow your order from placed to delivered.'],
              [TagIcon, 'Honest prices', 'Discounts show the original price right beside it.'],
            ].map(([Icon, t, d], i) => (
              <Reveal key={t} anim={i % 2 ? 'right' : 'left'} delay={i * 70} className="perk">
                <Icon />
                <h3>{t}</h3>
                <p className="muted">{d}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="row between" style={{ marginTop: '3rem' }}>
            <Stat end={total} label="products on the shelf" />
            <Stat end={cats.length} label="categories to explore" />
            <Stat end={48} label="hour dispatch promise" />
          </Reveal>
        </div>
      </section>

      <section className="container" style={{ paddingBottom: '2rem' }}>
        <Reveal anim="zoom" className="cta-band">
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2>Your wishlist is waiting.</h2>
            <p style={{ marginTop: '.6rem', opacity: 0.85 }}>Create a free account to save favourites, keep your cart and track orders.</p>
          </div>
          <LinkButton to="/register" size="lg" className="" style={{ position: 'relative', zIndex: 1 }}>Join Kiosk</LinkButton>
        </Reveal>
      </section>
    </div>
  );
}
