const Cart = require('../models/Cart');
const Food = require('../models/Food');
const { HttpError, requireId, requireText, requireQuantity } = require('../middleware/errors');

async function checkFood(foodId, quantity) {
  requireId(foodId);
  const food = await Food.findById(foodId);
  if (!food) throw new HttpError(404, 'Food not found');
  if (food.availableQuantity < quantity) throw new HttpError(400, 'Insufficient food quantity');
}
exports.create = async (req, res) => {
  const userName = requireText(req.body?.userName, 'userName');
  const quantity = requireQuantity(req.body?.quantity);
  const foodId = req.body?.foodId;
  await checkFood(foodId, quantity);
  res.status(201).json(await Cart.create({ userName, foodId, quantity }));
};
exports.list = async (req, res) => {
  const userName = requireText(req.params.userName, 'userName');
  res.json(await Cart.find({ userName }).populate('foodId').sort({ addedAt: -1 }));
};
exports.update = async (req, res) => {
  requireId(req.params.id);
  const quantity = requireQuantity(req.body?.quantity);
  const cart = await Cart.findById(req.params.id);
  if (!cart) throw new HttpError(404, 'Cart item not found');
  await checkFood(cart.foodId, quantity);
  cart.quantity = quantity;
  res.json(await cart.save());
};
exports.remove = async (req, res) => {
  requireId(req.params.id);
  const cart = await Cart.findByIdAndDelete(req.params.id);
  if (!cart) throw new HttpError(404, 'Cart item not found');
  res.json({ message: 'Cart item removed' });
};
