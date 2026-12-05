const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const c = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// slow down password guessing / bulk sign-ups
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Please try again in a few minutes.' } });

router.post('/register', limiter, c.register);
router.post('/login', limiter, c.login);
router.post('/forgot-password', limiter, c.forgotPassword);
router.post('/reset-password/:token', limiter, c.resetPassword);
router.get('/me', protect, c.me);
router.put('/profile', protect, c.updateProfile);
router.put('/password', protect, c.changePassword);

module.exports = router;
