import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Footer() {
  const { user } = useAuth();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="logo" style={{ color: 'var(--paper)' }}>
              <span className="logo-mark">K</span> Kiosk
            </div>
            <p style={{ marginTop: '.8rem', opacity: 0.8 }}>
              Everyday things, chosen well. A full-stack MERN capstone storefront with a demo payment flow.
            </p>
          </div>
          <div>
            <h4>Shop</h4>
            <Link to="/products">All products</Link>
            <Link to="/products?sort=newest">New arrivals</Link>
            <Link to="/wishlist">Wishlist</Link>
          </div>
          <div>
            <h4>Account</h4>
            {user ? (
              <>
                <Link to="/profile">Profile</Link>
                <Link to="/orders">Orders</Link>
              </>
            ) : (
              <>
                <Link to="/login">Log in</Link>
                <Link to="/register">Create account</Link>
              </>
            )}
            <Link to="/cart">Cart</Link>
          </div>
          <div>
            <h4>Good to know</h4>
            <span style={{ opacity: 0.85 }}>Free shipping above ₹999</span>
            <span style={{ opacity: 0.85, display: 'block' }}>Payments are simulated. No real cards.</span>
          </div>
        </div>
        <div className="legal">© {new Date().getFullYear()} Kiosk. Built as a MERN capstone project.</div>
      </div>
    </footer>
  );
}
