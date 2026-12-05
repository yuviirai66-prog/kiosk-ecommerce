const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Cart = require('../models/Cart');
const Wishlist = require('../models/Wishlist');
const { ApiError, asyncHandler, isId, escapeRegex, paginate } = require('../utils/helpers');

const SORTS = {
  newest: { createdAt: -1 },
  popular: { soldCount: -1, createdAt: -1 },
  rating: { ratingAvg: -1, ratingCount: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
};

// GET /api/products (public)  ?q &category &minPrice &maxPrice &inStock &sort &page &limit &includeDrafts
exports.list = asyncHandler(async (req, res) => {
  const { q, category, minPrice, maxPrice, inStock, sort, includeDrafts } = req.query;
  const filter = {};

  // Drafts are only visible to admins (checked on the server)
  if (!(includeDrafts === 'true' && req.user && req.user.role === 'admin')) filter.status = 'active';

  if (typeof q === 'string' && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ name: rx }, { description: rx }];
  }
  if (category) {
    if (!isId(category)) throw new ApiError(400, 'Invalid category');
    filter.category = category;
  }
  const min = Number(minPrice);
  const max = Number(maxPrice);
  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(min)) filter.price = { ...filter.price, $gte: min };
  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(max)) filter.price = { ...filter.price, $lte: max };
  if (inStock === 'true') filter.stock = { $gt: 0 };

  const { page, limit, skip } = paginate(req.query, 12, 50);
  const [products, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort(SORTS[sort] || SORTS.newest).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ products, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
});

// GET /api/products/:id (public)
exports.get = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Product not found');
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product || (product.status !== 'active' && req.user?.role !== 'admin')) throw new ApiError(404, 'Product not found');
  res.json({ product });
});

// Validates and cleans the body for create/update
async function cleanProductBody(b) {
  const out = {};
  if (typeof b.name !== 'string' || b.name.trim().length < 3) throw new ApiError(400, 'Product name needs at least 3 characters');
  out.name = b.name.trim();
  if (typeof b.description !== 'string' || b.description.trim().length < 10) throw new ApiError(400, 'Description needs at least 10 characters');
  out.description = b.description.trim();

  out.price = Number(b.price);
  if (!(out.price > 0)) throw new ApiError(400, 'Price must be greater than 0');
  if (b.mrp !== undefined && b.mrp !== null && b.mrp !== '') {
    out.mrp = Number(b.mrp);
    if (Number.isNaN(out.mrp) || out.mrp < out.price) throw new ApiError(400, 'MRP cannot be lower than the price');
  } else out.mrp = undefined;

  out.stock = Number(b.stock);
  if (!Number.isInteger(out.stock) || out.stock < 0) throw new ApiError(400, 'Stock must be a whole number, 0 or more');

  if (!isId(String(b.category)) || !(await Category.exists({ _id: b.category }))) throw new ApiError(400, 'Choose a valid category');
  out.category = b.category;

  out.status = b.status === 'draft' ? 'draft' : 'active';
  out.images = Array.isArray(b.images) ? b.images.filter((u) => typeof u === 'string' && u.trim()).map((u) => u.trim()).slice(0, 8) : [];
  out.variants = Array.isArray(b.variants)
    ? b.variants
        .filter((v) => v && typeof v.name === 'string' && Array.isArray(v.options))
        .map((v) => ({ name: v.name.trim(), options: v.options.map((o) => String(o).trim()).filter(Boolean) }))
        .filter((v) => v.name && v.options.length)
    : [];
  return out;
}

// POST /api/products (admin)
exports.create = asyncHandler(async (req, res) => {
  const product = await Product.create(await cleanProductBody(req.body));
  res.status(201).json(await product.populate('category', 'name slug'));
});

// PUT /api/products/:id (admin)
exports.update = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Product not found');
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  product.set(await cleanProductBody(req.body));
  await product.save();
  res.json(await product.populate('category', 'name slug'));
});

// DELETE /api/products/:id (admin)
exports.remove = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Product not found');
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  // clean up everything that pointed at it (past orders keep their own snapshot)
  await Promise.all([
    Review.deleteMany({ product: product._id }),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
    Wishlist.updateMany({}, { $pull: { products: product._id } }),
  ]);
  res.json({ message: 'Product deleted' });
});
