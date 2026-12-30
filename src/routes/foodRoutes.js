const router = require('express').Router();
const food = require('../controllers/foodController');
router.route('/').post(food.create).get(food.list);
router.route('/:id').get(food.get).put(food.update).delete(food.remove);
module.exports = router;
