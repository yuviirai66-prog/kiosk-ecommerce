const router = require('express').Router();
const c = require('../controllers/productController');
const reviews = require('../controllers/reviewController');
const { protect, optionalAuth, adminOnly } = require('../middleware/auth');

router.get('/', optionalAuth, c.list); // optionalAuth lets admins see drafts
router.post('/', protect, adminOnly, c.create);
router.get('/:id', optionalAuth, c.get);
router.put('/:id', protect, adminOnly, c.update);
router.delete('/:id', protect, adminOnly, c.remove);

router.get('/:id/reviews', reviews.list);
router.post('/:id/reviews', protect, reviews.create);

module.exports = router;
