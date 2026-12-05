const router = require('express').Router();
const c = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly); // everything under /api/admin is admin-only
router.get('/stats', c.stats);
router.get('/users', c.users);
router.put('/users/:id', c.updateUser);

module.exports = router;
