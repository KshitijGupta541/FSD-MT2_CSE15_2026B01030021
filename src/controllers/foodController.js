const Food = require('../models/Food');
const { HttpError, requireId, pick } = require('../middleware/errors');
const fields = ['itemName', 'category', 'price', 'availableQuantity', 'description'];

exports.create = async (req, res) => {
  const food = await Food.create(pick(req.body, fields));
  res.status(201).json(food);
};
exports.list = async (req, res) => res.json(await Food.find().sort({ createdAt: -1 }));
exports.get = async (req, res) => {
  requireId(req.params.id);
  const food = await Food.findById(req.params.id);
  if (!food) throw new HttpError(404, 'Food not found');
  res.json(food);
};
exports.update = async (req, res) => {
  requireId(req.params.id);
  const changes = pick(req.body, fields);
  if (!Object.keys(changes).length) throw new HttpError(400, 'No food fields supplied');
  const food = await Food.findByIdAndUpdate(req.params.id, changes, { new: true, runValidators: true });
  if (!food) throw new HttpError(404, 'Food not found');
  res.json(food);
};
exports.remove = async (req, res) => {
  requireId(req.params.id);
  const food = await Food.findByIdAndDelete(req.params.id);
  if (!food) throw new HttpError(404, 'Food not found');
  res.json({ message: 'Food deleted' });
};
