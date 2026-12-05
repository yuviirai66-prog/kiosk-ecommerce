// Shop rules. These MUST match client/src/utils/format.js
const FREE_SHIPPING_AT = 999;
const SHIPPING_FEE = 49;
const TAX_RATE = 0.05;

const ORDER_STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_METHODS = ['mock_card', 'mock_upi', 'cod'];
const PAYMENT_STATUSES = ['pending', 'paid', 'failed'];

function calcTotals(subtotal) {
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE;
  const tax = Math.round(subtotal * TAX_RATE);
  return { subtotal, shipping, tax, total: subtotal + shipping + tax };
}

module.exports = { FREE_SHIPPING_AT, SHIPPING_FEE, TAX_RATE, ORDER_STATUSES, PAYMENT_METHODS, PAYMENT_STATUSES, calcTotals };
