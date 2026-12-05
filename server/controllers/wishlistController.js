const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { ApiError, asyncHandler, isId } = require('../utils/helpers');

const respond = async (res, userId) => {
  const list = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    match: { status: 'active' },
    populate: { path: 'category', select: 'name slug' },
  });
  res.json({ products: list ? list.products.filter(Boolean) : [] });
};

// GET /api/wishlist
exports.get = asyncHandler(async (req, res) => respond(res, req.user._id));

// POST /api/wishlist/:productId   (toggles: add if missing, remove if present)
exports.toggle = asyncHandler(async (req, res) => {
  if (!isId(req.params.productId) || !(await Product.exists({ _id: req.params.productId }))) throw new ApiError(404, 'Product not found');

  let list = await Wishlist.findOne({ user: req.user._id });
  if (!list) list = new Wishlist({ user: req.user._id, products: [] });

  const index = list.products.findIndex((p) => String(p) === req.params.productId);
  if (index >= 0) list.products.splice(index, 1);
  else list.products.push(req.params.productId);
  await list.save();
  await respond(res, req.user._id);
});
