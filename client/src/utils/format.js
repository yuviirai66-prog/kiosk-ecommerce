export const inr = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n) || 0);

export const dateShort = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const dateTime = (d) =>
  new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Shop rules shared with the backend (see BACKEND_GUIDE.md)
export const FREE_SHIPPING_AT = 999;
export const SHIPPING_FEE = 49;
export const TAX_RATE = 0.05;

export function calcTotals(subtotal) {
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

export const ORDER_STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

// Friendly placeholder when a product has no image
export function placeholder(text = 'K') {
  const letter = encodeURIComponent((text || 'K').trim().charAt(0).toUpperCase());
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><rect width='600' height='600' fill='%23FFD23F'/><circle cx='430' cy='170' r='150' fill='%23E23D25' stroke='%2312301F' stroke-width='6'/><text x='50%25' y='62%25' font-family='Georgia,serif' font-weight='bold' font-size='260' text-anchor='middle' fill='%2312301F'>${letter}</text></svg>`;
  return `data:image/svg+xml;utf8,${svg}`;
}

export const productImage = (p, i = 0) => (p?.images && p.images[i]) || placeholder(p?.name);

export function validateEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

// Use as onError on <img>: swaps a broken image for the placeholder (once)
export function imgFallback(e, name) {
  if (e.currentTarget.dataset.failed) return;
  e.currentTarget.dataset.failed = '1';
  e.currentTarget.src = placeholder(name);
}
