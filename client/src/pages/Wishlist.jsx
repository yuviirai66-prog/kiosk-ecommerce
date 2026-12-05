import { useWishlist } from '../context/WishlistContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import ProductCard from '../components/ProductCard.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Reveal from '../components/Reveal.jsx';

export default function Wishlist() {
  const { products } = useWishlist();
  const { user } = useAuth();

  return (
    <div className="page container section-pad" style={{ paddingTop: '2.5rem' }}>
      <Reveal>
        <span className="hand">saved for later</span>
        <h1 style={{ fontSize: 'clamp(2.2rem,5vw,3.6rem)', marginBottom: '2rem' }}>Wishlist</h1>
      </Reveal>
      {!user ? (
        <EmptyState face="🔐" title="Log in to see your wishlist" text="Tap the heart on any product to save it here." actionTo="/login" actionLabel="Log in" />
      ) : products.length === 0 ? (
        <EmptyState face="💛" title="Nothing saved yet" text="Tap the heart on any product and it will wait for you here." actionTo="/products" actionLabel="Find something you like" />
      ) : (
        <div className="product-grid">
          {products.map((p, i) => (
            <Reveal key={p._id} anim="zoom" delay={(i % 4) * 80}><ProductCard product={p} /></Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
