import { Link } from 'react-router-dom';

// Adds a ripple wave at the exact tap position
function makeRipple(e) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const span = document.createElement('span');
  span.className = 'ripple';
  span.style.width = span.style.height = `${size}px`;
  span.style.left = `${e.clientX - rect.left - size / 2}px`;
  span.style.top = `${e.clientY - rect.top - size / 2}px`;
  el.appendChild(span);
  setTimeout(() => span.remove(), 650);
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  onClick,
  loading = false,
  disabled = false,
  type = 'button',
  block = false,
  ...rest
}) {
  const handle = (e) => {
    makeRipple(e);
    if (onClick) onClick(e);
  };
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${block ? 'btn-block' : ''} ${className}`}
      onClick={handle}
      disabled={disabled || loading}
      {...rest}
    >
      {loading && <span className="btn-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function LinkButton({ to, children, variant = 'primary', size = 'md', className = '', block = false, ...rest }) {
  return (
    <Link
      to={to}
      onClick={makeRipple}
      className={`btn btn-${variant} btn-${size} ${block ? 'btn-block' : ''} ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}
