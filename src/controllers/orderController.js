const Food = require('../models/Food');
const Order = require('../models/Order');
const { HttpError, requireId, requireText, requireQuantity } = require('../middleware/errors');

exports.create = async (req, res) => {
  const userName = requireText(req.body?.userName, 'userName');
  const deliveryAddress = requireText(req.body?.deliveryAddress, 'deliveryAddress');
  if (!Array.isArray(req.body?.items) || !req.body.items.length) {
    throw new HttpError(400, 'At least one item is required');
  }
  // Combine repeated food IDs before checking stock.
  const quantities = new Map();
  for (const item of req.body.items) {
    requireId(item?.foodId);
    const quantity = requireQuantity(item.quantity);
    const id = String(item.foodId).toLowerCase();
    quantities.set(id, requireQuantity((quantities.get(id) || 0) + quantity));
  }
  const reserved = [];
  let order;
  try {
    const items = [];
    for (const [foodId, quantity] of quantities) {
      // The condition and decrement happen together for each food document.
      const food = await Food.findOneAndUpdate(
        { _id: foodId, availableQuantity: { $gte: quantity } },
        { $inc: { availableQuantity: -quantity } },
        { new: true }
      );
      if (!food) {
        if (!await Food.exists({ _id: foodId })) throw new HttpError(404, 'Food not found');
        throw new HttpError(400, 'Insufficient food quantity');
      }
      reserved.push({ foodId, quantity });
      items.push({ foodId, itemName: food.itemName, price: food.price, quantity });
    }
    const totalAmount = Math.round(items.reduce((sum, i) => sum + i.price * i.quantity, 0) * 100) / 100;
    order = await Order.create({ userName, deliveryAddress, items, totalAmount });
  } catch (err) {
    // Restore reservations if any item or order creation fails on standalone MongoDB.
    await Promise.all(reserved.map(({ foodId, quantity }) =>
      Food.updateOne({ _id: foodId }, { $inc: { availableQuantity: quantity } })
    ));
    throw err;
  }
  res.status(201).json(order);
};
exports.list = async (req, res) => res.json(await Order.find().sort({ orderDate: -1 }));
exports.get = async (req, res) => {
  requireId(req.params.id);
  const order = await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
};
exports.updateStatus = async (req, res) => {
  requireId(req.params.id);
  const orderStatus = req.body?.orderStatus;
  if (!['Out for Delivery', 'Delivered'].includes(orderStatus)) {
    throw new HttpError(400, 'Status must be Out for Delivery or Delivered');
  }
  const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus }, { new: true, runValidators: true });
  if (!order) throw new HttpError(404, 'Order not found');
  res.json(order);
};
