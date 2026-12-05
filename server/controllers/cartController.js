const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { loadCart, shapeCart } = require('../utils/cart');
const { ApiError, asyncHandler, isId } = require('../utils/helpers');

// Same variant choice? ({Size:'M'} equals {Size:'M'})
const sameVariant = (a = {}, b = {}) => {
  const ka = Object.keys(a).sort();
  const kb = Object.keys(b).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && a[k] === b[k]);
};

const respond = async (res, userId) => res.json(shapeCart(await loadCart(userId)));

// GET /api/cart
exports.get = asyncHandler(async (req, res) => respond(res, req.user._id));

// POST /api/cart  { productId, quantity, variant }
exports.add = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const quantity = Number(req.body.quantity ?? 1);
  if (!isId(String(productId))) throw new ApiError(400, 'Invalid product');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new ApiError(400, 'Quantity must be between 1 and 99');

  const product = await Product.findOne({ _id: productId, status: 'active' });
  if (!product) throw new ApiError(404, 'Product not found');
  if (product.stock <= 0) throw new ApiError(400, 'Sorry, this product is sold out');

  // every variant group (Size, Colour...) needs a valid chosen option
  const picked = req.body.variant && typeof req.body.variant === 'object' ? req.body.variant : {};
  const variant = {};
  for (const v of product.variants) {
    const choice = picked[v.name];
    if (typeof choice !== 'string' || !v.options.includes(choice)) throw new ApiError(400, `Please choose a valid ${v.name.toLowerCase()}`);
    variant[v.name] = choice;
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = new Cart({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => String(i.product) === String(product._id) && sameVariant(i.variant, variant));
  const newQty = (existing ? existing.quantity : 0) + quantity;
  if (newQty > product.stock) throw new ApiError(400, `Only ${product.stock} in stock${existing ? ` (you already have ${existing.quantity} in your cart)` : ''}`);

  if (existing) existing.quantity = newQty;
  else cart.items.push({ product: product._id, quantity, variant });
  await cart.save();
  await respond(res, req.user._id);
});

// PUT /api/cart/:itemId  { quantity }
exports.update = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw new ApiError(400, 'Quantity must be between 1 and 99');

  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart && isId(req.params.itemId) ? cart.items.id(req.params.itemId) : null;
  if (!item) throw new ApiError(404, 'Cart item not found');

  const product = await Product.findById(item.product);
  if (!product) throw new ApiError(404, 'This product is no longer available');
  if (quantity > product.stock) throw new ApiError(400, `Only ${product.stock} in stock`);

  item.quantity = quantity;
  await cart.save();
  await respond(res, req.user._id);
});

// DELETE /api/cart/:itemId
exports.remove = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  const item = cart && isId(req.params.itemId) ? cart.items.id(req.params.itemId) : null;
  if (!item) throw new ApiError(404, 'Cart item not found');
  item.deleteOne();
  await cart.save();
  await respond(res, req.user._id);
});

// DELETE /api/cart  (empty everything)
exports.clear = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] });
  await respond(res, req.user._id);
});
