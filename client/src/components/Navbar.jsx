import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from './Icons.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useCart();
  const wish = useWishlist();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  const menuRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [location.pathname]);

  useEffect(() => {
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (e) => {
    e.preventDefault();
    navigate(`/products?q=${encodeURIComponent(q.trim())}`);
  };

  const doLogout = () => {
    logout();
    toast.info('Logged out. See you soon!');
    navigate('/');
  };

  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="logo" aria-label="Kiosk home">
          <span className="logo-mark">K</span>
          Kiosk
        </Link>
        <nav className={`nav-links ${open ? 'open' : ''}`}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/products">Shop</NavLink>
          {user && <NavLink to="/orders">My orders</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-spacer" />
        <form className="nav-search" onSubmit={search} role="search">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" aria-label="Search products" />
          <button type="submit" aria-label="Search"><SearchIcon /></button>
        </form>
        <div className="nav-actions">
          <Link to="/wishlist" className="icon-btn" aria-label="Wishlist">
            <HeartIcon />
            {wish.count > 0 && <span key={wish.count} className="badge-count">{wish.count}</span>}
          </Link>
          <Link to="/cart" className="icon-btn" aria-label="Cart">
            <CartIcon />
            {count > 0 && <span key={count} className="badge-count">{count}</span>}
          </Link>
          {user ? (
            <div className="user-menu" ref={menuRef}>
              <button className="icon-btn" onClick={() => setMenu((m) => !m)} aria-label="Account menu" aria-expanded={menu}>
                <UserIcon />
              </button>
              {menu && (
                <div className="dropdown">
                  <div className="who">
                    <b>{user.name}</b>
                    <div className="muted" style={{ fontSize: '.85rem' }}>{user.email}</div>
                  </div>
                  <Link to="/profile">Profile and addresses</Link>
                  <Link to="/orders">My orders</Link>
                  {user.role === 'admin' && <Link to="/admin">Admin dashboard</Link>}
                  <button onClick={doLogout}>Log out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-md btn-primary" style={{ padding: '.5rem 1.2rem' }}>Log in</Link>
          )}
          <button className="icon-btn menu-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}
