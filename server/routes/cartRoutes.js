const router = require('express').Router();
const c = require('../controllers/cartController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', c.get);
router.post('/', c.add);
router.delete('/', c.clear);
router.put('/:itemId', c.update);
router.delete('/:itemId', c.remove);

module.exports = router;
