const Review = require('../models/Review');
const Product = require('../models/Product');
const { ApiError, asyncHandler, isId } = require('../utils/helpers');

// Recalculates the product's average rating from all of its reviews
async function refreshRating(productId) {
  const [agg] = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, {
    ratingAvg: agg ? Math.round(agg.avg * 10) / 10 : 0,
    ratingCount: agg ? agg.count : 0,
  });
}

// GET /api/products/:id/reviews (public)
exports.list = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Product not found');
  res.json(await Review.find({ product: req.params.id }).populate('user', 'name').sort('-createdAt'));
});

// POST /api/products/:id/reviews (logged in)
exports.create = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Product not found');
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const rating = Number(req.body.rating);
  const comment = req.body.comment;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new ApiError(400, 'Rating must be 1 to 5');
  if (typeof comment !== 'string' || comment.trim().length < 3) throw new ApiError(400, 'Write a short comment (at least 3 characters)');
  if (await Review.exists({ user: req.user._id, product: product._id })) throw new ApiError(409, 'You have already reviewed this product');

  const review = await Review.create({ user: req.user._id, product: product._id, rating, comment: comment.trim() });
  await refreshRating(product._id);
  res.status(201).json(await review.populate('user', 'name'));
});
