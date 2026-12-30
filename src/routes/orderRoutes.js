const router = require('express').Router();
const orders = require('../controllers/orderController');
router.route('/').post(orders.create).get(orders.list);
router.get('/:id', orders.get);
router.put('/:id/status', orders.updateStatus);
module.exports = router;
