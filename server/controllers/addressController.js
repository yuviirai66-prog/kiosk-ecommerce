const Address = require('../models/Address');
const { ApiError, asyncHandler, isId } = require('../utils/helpers');

// Validates and picks only the allowed fields
function cleanAddress(b) {
  const f = {};
  for (const k of ['fullName', 'phone', 'line1', 'line2', 'city', 'state', 'pincode']) f[k] = typeof b[k] === 'string' ? b[k].trim() : '';
  if (f.fullName.length < 2) throw new ApiError(400, 'Enter the receiver’s name');
  if (!/^\d{10}$/.test(f.phone)) throw new ApiError(400, 'Phone must be 10 digits');
  if (f.line1.length < 5) throw new ApiError(400, 'Enter a full street address');
  if (!f.city) throw new ApiError(400, 'City is required');
  if (!f.state) throw new ApiError(400, 'State is required');
  if (!/^\d{6}$/.test(f.pincode)) throw new ApiError(400, 'Pincode must be 6 digits');
  return f;
}

// Every query filters by the logged-in user, so nobody can touch someone else's address
const findMine = async (req) => {
  const addr = isId(req.params.id) ? await Address.findOne({ _id: req.params.id, user: req.user._id }) : null;
  if (!addr) throw new ApiError(404, 'Address not found');
  return addr;
};

// GET /api/addresses
exports.list = asyncHandler(async (req, res) => res.json(await Address.find({ user: req.user._id }).sort('createdAt')));

// POST /api/addresses
exports.create = asyncHandler(async (req, res) => {
  if ((await Address.countDocuments({ user: req.user._id })) >= 10) throw new ApiError(400, 'You can save up to 10 addresses');
  res.status(201).json(await Address.create({ ...cleanAddress(req.body), user: req.user._id }));
});

// PUT /api/addresses/:id
exports.update = asyncHandler(async (req, res) => {
  const addr = await findMine(req);
  addr.set(cleanAddress(req.body));
  await addr.save();
  res.json(addr);
});

// DELETE /api/addresses/:id
exports.remove = asyncHandler(async (req, res) => {
  const addr = await findMine(req);
  await addr.deleteOne();
  res.json({ message: 'Address deleted' });
});
