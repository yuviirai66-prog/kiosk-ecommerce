const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const { ApiError, asyncHandler, formatUser, EMAIL_RE, strongPassword } = require('../utils/helpers');

const WEAK_PW = 'Password needs 8+ characters with at least one letter and one number';

// POST /api/auth/register  (public) - always creates a "customer"
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof name !== 'string' || name.trim().length < 2) throw new ApiError(400, 'Name must be at least 2 characters');
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) throw new ApiError(400, 'Enter a valid email address');
  if (!strongPassword(password)) throw new ApiError(400, WEAK_PW);

  const cleanEmail = email.trim().toLowerCase();
  if (await User.findOne({ email: cleanEmail })) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({
    name: name.trim(),
    email: cleanEmail,
    passwordHash: await bcrypt.hash(password, 12),
    role: 'customer',
  });
  res.status(201).json({ token: generateToken(user._id), user: formatUser(user) });
});

// POST /api/auth/login  (public)
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  // same message for "no such user" and "wrong password" so attackers can't probe for emails
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw new ApiError(401, 'Incorrect email or password');
  if (!user.isActive) throw new ApiError(403, 'This account has been deactivated. Please contact support');

  res.json({ token: generateToken(user._id), user: formatUser(user) });
});

// GET /api/auth/me  (logged in)
exports.me = asyncHandler(async (req, res) => {
  res.json({ user: formatUser(req.user) });
});

// PUT /api/auth/profile  (logged in)
exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  if (typeof name !== 'string' || name.trim().length < 2) throw new ApiError(400, 'Name must be at least 2 characters');
  if (phone !== undefined && phone !== '' && !/^\d{10}$/.test(String(phone))) throw new ApiError(400, 'Phone must be 10 digits');

  req.user.name = name.trim();
  req.user.phone = phone ? String(phone) : '';
  await req.user.save();
  res.json({ user: formatUser(req.user) });
});

// PUT /api/auth/password  (logged in)
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== 'string' || !currentPassword) throw new ApiError(400, 'Enter your current password');
  if (!strongPassword(newPassword)) throw new ApiError(400, WEAK_PW);

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (!(await bcrypt.compare(currentPassword, user.passwordHash))) throw new ApiError(400, 'Current password is incorrect');

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();
  res.json({ message: 'Password changed successfully' });
});

// POST /api/auth/forgot-password  (public)
// For this demo the reset link is printed in the SERVER CONSOLE instead of being emailed.
exports.forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (typeof email !== 'string' || !EMAIL_RE.test(email.trim())) throw new ApiError(400, 'Enter a valid email address');

  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (user && user.isActive) {
    const token = crypto.randomBytes(32).toString('hex');
    user.resetToken = crypto.createHash('sha256').update(token).digest('hex'); // only the hash is stored
    user.resetExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    const link = `${(process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0]}/reset-password/${token}`;
    console.log(`\n[DEMO] Password reset link for ${user.email} (valid 15 min):\n${link}\n`);
  }
  // identical reply whether or not the email exists
  res.json({ message: 'If that email is registered, a reset link is on its way.' });
});

// POST /api/auth/reset-password/:token  (public)
exports.resetPassword = asyncHandler(async (req, res) => {
  if (!strongPassword(req.body.password)) throw new ApiError(400, WEAK_PW);
  const hashed = crypto.createHash('sha256').update(String(req.params.token)).digest('hex');
  const user = await User.findOne({ resetToken: hashed, resetExpires: { $gt: new Date() } }).select('+resetToken +resetExpires');
  if (!user) throw new ApiError(400, 'This reset link is invalid or has expired');

  user.passwordHash = await bcrypt.hash(req.body.password, 12);
  user.resetToken = undefined;
  user.resetExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can log in now.' });
});
