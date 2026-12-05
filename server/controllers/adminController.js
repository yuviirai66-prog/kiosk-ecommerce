const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const { ApiError, asyncHandler, isId, paginate } = require('../utils/helpers');
const { ORDER_STATUSES } = require('../utils/constants');

// GET /api/admin/stats
exports.stats = asyncHandler(async (req, res) => {
  const [sales, byStatus, totalOrders, totalUsers, totalProducts, lowStock, recentOrders] = await Promise.all([
    Order.aggregate([{ $match: { orderStatus: { $ne: 'Cancelled' } } }, { $group: { _id: null, total: { $sum: '$totals.total' } } }]),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.find({ stock: { $lte: 5 } }).sort('stock').limit(5).select('name stock'),
    Order.find().sort('-createdAt').limit(5).populate('user', 'name'),
  ]);

  const ordersByStatus = Object.fromEntries(ORDER_STATUSES.map((s) => [s, 0]));
  byStatus.forEach((b) => (ordersByStatus[b._id] = b.count));

  res.json({ totalSales: sales[0]?.total || 0, totalOrders, totalUsers, totalProducts, ordersByStatus, lowStock, recentOrders });
});

// GET /api/admin/users  ?page &limit
exports.users = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query, 10, 50);
  const [users, total] = await Promise.all([User.find().sort('-createdAt').skip(skip).limit(limit), User.countDocuments()]);
  res.json({ users, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// PUT /api/admin/users/:id  { isActive }
exports.updateUser = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'User not found');
  if (typeof req.body.isActive !== 'boolean') throw new ApiError(400, 'isActive must be true or false');
  if (String(req.user._id) === req.params.id) throw new ApiError(400, 'You can’t deactivate your own account');

  const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user });
});
