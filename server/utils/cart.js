const Cart = require('../models/Cart');

// Loads (or creates) the user's cart with product details filled in
async function loadCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name price images stock status variants',
  });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

// Shape the frontend expects: { items: [{ _id, product, quantity, variant }], subtotal }
// Prices always come from the database, never from the client.
function shapeCart(cart) {
  const items = cart.items
    .filter((i) => i.product) // product may have been deleted
    .map((i) => ({ _id: i._id, product: i.product, quantity: i.quantity, variant: i.variant || {} }));
  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  return { items, subtotal };
}

module.exports = { loadCart, shapeCart };
