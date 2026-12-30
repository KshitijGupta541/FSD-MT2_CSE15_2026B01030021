const mongoose = require('mongoose');
const itemSchema = new mongoose.Schema({
  foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
  itemName: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 }
}, { _id: false });
const schema = new mongoose.Schema({
  userName: { type: String, required: true, trim: true },
  items: { type: [itemSchema], required: true, validate: v => v.length > 0 },
  deliveryAddress: { type: String, required: true, trim: true },
  totalAmount: { type: Number, required: true, min: 0 },
  orderStatus: { type: String, enum: ['Placed', 'Out for Delivery', 'Delivered'], default: 'Placed' },
  orderDate: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Order', schema);
