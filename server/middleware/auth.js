const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { ApiError, asyncHandler } = require('../utils/helpers');

async function userFromHeader(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const decoded = jwt.verify(header.slice(7), process.env.JWT_SECRET); // throws if invalid/expired
  return User.findById(decoded.id);
}

// Requires a valid login
const protect = asyncHandler(async (req, res, next) => {
  const user = await userFromHeader(req);
  if (!user) throw new ApiError(401, 'Please log in to continue');
  if (!user.isActive) throw new ApiError(401, 'This account has been deactivated');
  req.user = user;
  next();
});

// Login is optional: attaches req.user if a valid token is sent, otherwise carries on as a guest
const optionalAuth = asyncHandler(async (req, res, next) => {
  try {
    const user = await userFromHeader(req);
    if (user && user.isActive) req.user = user;
  } catch {
    /* invalid token: treat as guest */
  }
  next();
});

// Must come AFTER protect. Role checks are enforced here on the server.
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') return next(new ApiError(403, 'Admins only'));
  next();
};

module.exports = { protect, optionalAuth, adminOnly };
