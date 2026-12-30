const router = require('express').Router();
const cart = require('../controllers/cartController');
router.post('/', cart.create);
router.route('/:id').put(cart.update).delete(cart.remove);
router.get('/:userName', cart.list);
module.exports = router;
