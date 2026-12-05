import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { inr, productImage, imgFallback } from '../utils/format.js';
import { HeartIcon, PlusIcon } from './Icons.jsx';
import Stars from './Stars.jsx';
import Button from './Button.jsx';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const { add, busy } = useCart();
  const { ids, toggle } = useWishlist();
  const navigate = useNavigate();
  const out = product.stock <= 0;
  const off = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0;
  const hasVariants = product.variants && product.variants.length > 0;
  const liked = ids.has(product._id);

  const quickAdd = () => {
    if (hasVariants) return navigate(`/products/${product._id}`);
    add(product._id, 1, {});
  };

  return (
    <article className="pcard">
      <div className="pcard-img">
        <Link to={`/products/${product._id}`} aria-label={product.name}>
          <img src={productImage(product)} alt={product.name} loading="lazy" onError={(e) => imgFallback(e, product.name)} />
        </Link>
        <div className="pcard-tag row" style={{ gap: '.4rem' }}>
          {out && <span className="pill st-Cancelled">Sold out</span>}
          {!out && off > 0 && <span className="pill" style={{ background: 'var(--butter)' }}>{off}% off</span>}
          {!out && product.stock <= 5 && <span className="pill st-Shipped">Only {product.stock} left</span>}
        </div>
        <button
          className={`icon-btn heart pcard-wish ${liked ? 'on' : ''}`}
          onClick={() => toggle(product._id)}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <HeartIcon />
        </button>
      </div>
      <div className="pcard-body">
        <span className="pcard-cat">{product.category?.name || 'Goods'}</span>
        <Link to={`/products/${product._id}`} className="pcard-name">{product.name}</Link>
        <Stars value={product.ratingAvg || 0} count={product.ratingCount || 0} />
        <div className="pcard-foot">
          <div>
            <span className="price">{inr(product.price)}</span>
            {off > 0 && <span className="mrp">{inr(product.mrp)}</span>}
          </div>
          <Button size="sm" disabled={out || busy} onClick={quickAdd} aria-label={`Add ${product.name} to cart`}>
            <PlusIcon width="16" height="16" /> {hasVariants ? 'Choose' : 'Add'}
          </Button>
        </div>
      </div>
    </article>
  );
}
