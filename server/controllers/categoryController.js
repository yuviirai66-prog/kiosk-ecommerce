const Category = require('../models/Category');
const Product = require('../models/Product');
const { ApiError, asyncHandler, isId, escapeRegex, slugify } = require('../utils/helpers');

const checkName = (name) => {
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 40) {
    throw new ApiError(400, 'Category name must be 2 to 40 characters');
  }
  return name.trim();
};

// GET /api/categories (public)
exports.list = asyncHandler(async (req, res) => {
  res.json(await Category.find().sort('name'));
});

// POST /api/categories (admin)
exports.create = asyncHandler(async (req, res) => {
  const name = checkName(req.body.name);
  if (await Category.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, 'i') })) throw new ApiError(409, 'That category already exists');
  res.status(201).json(await Category.create({ name, slug: slugify(name) }));
});

// PUT /api/categories/:id (admin)
exports.update = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Category not found');
  const name = checkName(req.body.name);
  const clash = await Category.findOne({ name: new RegExp(`^${escapeRegex(name)}$`, 'i'), _id: { $ne: req.params.id } });
  if (clash) throw new ApiError(409, 'That category already exists');

  const cat = await Category.findByIdAndUpdate(req.params.id, { name, slug: slugify(name) }, { new: true, runValidators: true });
  if (!cat) throw new ApiError(404, 'Category not found');
  res.json(cat);
});

// DELETE /api/categories/:id (admin)
exports.remove = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(404, 'Category not found');
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) throw new ApiError(400, `This category still has ${inUse} product(s). Move or delete them first.`);
  const cat = await Category.findByIdAndDelete(req.params.id);
  if (!cat) throw new ApiError(404, 'Category not found');
  res.json({ message: 'Category deleted' });
});
