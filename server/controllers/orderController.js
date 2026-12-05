const crypto = require('crypto');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Address = require('../models/Address');
const Cart = require('../models/Cart');
const { loadCart } = require('../utils/cart');
const { ApiError, asyncHandler, isId, paginate } = require('../utils/helpers');
const { calcTotals, ORDER_STATUSES, PAYMENT_METHODS } = require('../utils/constants');

const newOrderNumber = () => `KS-${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

// Put stock back (used when an order is cancelled or something fails half-way)
async function restoreStock(items) {
  await Promise.all(
    items.map((i) => i.product && Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity, soldCount: -i.quantity } }))
  );
}

// POST /api/orders  { addressId, paymentMethod, paymentOutcome }
exports.create = asyncHandler(async (req, res) => {
  const { addressId, paymentMethod, paymentOutcome } = req.body;
  if (!PAYMENT_METHODS.includes(paymentMethod)) throw new ApiError(400, 'Choose a valid payment method');
  if (!isId(String(addressId))) throw new ApiError(400, 'Choose a delivery address');

  // 1. the address must belong to this user
  const address = await Address.findOne({ _id: addressId, user: req.user._id });
  if (!address) throw new ApiError(400, 'Delivery address not found');

  // 2. the cart must have something in it
  const cart = await loadCart(req.user._id);
  const lines = cart.items.filter((i) => i.product);
  if (lines.length === 0) throw new ApiError(400, 'Your cart is empty');

  // 3. re-check every product against the database (price, status, stock)
  for (const l of lines) {
    if (l.product.status !== 'active') throw new ApiError(400, `"${l.product.name}" is no longer available. Please remove it from your cart.`);
    if (l.quantity > l.product.stock) {
      throw new ApiError(409, l.product.stock === 0 ? `"${l.product.name}" just sold out` : `Only ${l.product.stock} of "${l.product.name}" left`);
    }
  }

  // 4. simulated payment (the demo "failure" option creates no order and takes no stock)
  const isCOD = paymentMethod === 'cod';
  if (!isCOD && paymentOutcome === 'failure') {
    throw new ApiError(402, 'Demo payment failed. No money was taken and your cart is unchanged. Try again.');
  }

  // 5. reserve stock atomically: the update only succeeds if enough stock is still there
  const reserved = [];
  try {
    for (const l of lines) {
      const r = await Product.updateOne({ _id: l.product._id, stock: { $gte: l.quantity } }, { $inc: { stock: -l.quantity, soldCount: l.quantity } });
      if (r.modifiedCount !== 1) throw new ApiError(409, `"${l.product.name}" just sold out. Please review your cart.`);
      reserved.push({ product: l.product._id, quantity: l.quantity });
    }

    const subtotal = lines.reduce((s, l) => s + l.product.price * l.quantity, 0);
    const order = await Order.create({
      user: req.user._id,
      orderNumber: newOrderNumber(),
      items: lines.map((l) => ({
        product: l.product._id,
        name: l.product.name,
        image: (l.product.images && l.product.images[0]) || '',
        price: l.product.price,
        quantity: l.quantity,
        variant: l.variant || {},
      })),
      addressSnapshot: {
        fullName: address.fullName, phone: address.phone, line1: address.line1, line2: address.line2,
        city: address.city, state: address.state, pincode: address.pincode,
      },
      totals: calcTotals(subtotal),
      paymentMethod,
      paymentStatus: isCOD ? 'pending' : 'paid',
      orderStatus: 'Placed',
    });

    await Cart.updateOne({ user: req.user._id }, { items: [] });
    res.status(201).json({ order });
  } catch (err) {
    await restoreStock(reserved); // undo any stock we already took
    throw err;
  }
});

// GET /api/orders/mine  ?status &page &limit
exports.mine = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) {
    if (!ORDER_STATUSES.includes(req.query.status)) throw new ApiError(400, 'Invalid status');
    filter.orderStatus = req.query.status;
  }
  const { page, limit, skip } = paginate(req.query, 6, 30);
  const [orders, total] = await Promise.all([Order.find(filter).sort('-createdAt').skip(skip).limit(limit), Order.countDocuments(filter)]);
  res.json({ orders, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// GET /api/orders/:id  (the owner or an admin)
exports.getOne = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  const ownerId = order && String(order.user._id || order.user);
  // 404 (not 403) for other people's orders so ids can't be probed
  if (!order || (ownerId !== String(req.user._id) && req.user.role !== 'admin')) throw new ApiError(404, 'Order not found');
  res.json({ order });
});

// PUT /api/orders/:id/cancel  (owner, only while Placed or Confirmed)
exports.cancel = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new ApiError(404, 'Order not found');
  if (!['Placed', 'Confirmed'].includes(order.orderStatus)) throw new ApiError(400, `An order that is ${order.orderStatus.toLowerCase()} can no longer be cancelled`);

  order.orderStatus = 'Cancelled';
  await order.save();
  await restoreStock(order.items);
  res.json({ order });
});

// GET /api/orders  (admin)  ?status &page &limit
exports.listAll = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    if (!ORDER_STATUSES.includes(req.query.status)) throw new ApiError(400, 'Invalid status');
    filter.orderStatus = req.query.status;
  }
  const { page, limit, skip } = paginate(req.query, 10, 50);
  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort('-createdAt').skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ orders, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// PUT /api/orders/:id/status  { status }  (admin)
// Rules: forward only (Placed > Confirmed > Shipped > Delivered); Cancelled only before Shipped.
const RANK = { Placed: 0, Confirmed: 1, Shipped: 2, Delivered: 3 };
exports.updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!isId(req.params.id)) throw new ApiError(404, 'Order not found');
  if (!ORDER_STATUSES.includes(status)) throw new ApiError(400, 'Invalid status');

  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) throw new ApiError(404, 'Order not found');

  const current = order.orderStatus;
  if (current === 'Delivered' || current === 'Cancelled') throw new ApiError(400, `A ${current.toLowerCase()} order can’t be changed`);
  if (status === current) throw new ApiError(400, `Order is already ${current}`);
  if (status === 'Cancelled') {
    if (RANK[current] >= RANK.Shipped) throw new ApiError(400, 'A shipped order can’t be cancelled');
  } else if (RANK[status] < RANK[current]) {
    throw new ApiError(400, `Can’t move an order back from ${current} to ${status}`);
  }

  order.orderStatus = status;
  if (status === 'Delivered' && order.paymentMethod === 'cod') order.paymentStatus = 'paid'; // cash collected on delivery
  await order.save();
  if (status === 'Cancelled') await restoreStock(order.items);
  res.json({ order });
});
