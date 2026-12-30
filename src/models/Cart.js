const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  userName: { type: String, required: true, trim: true },
  foodId: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true },
  quantity: { type: Number, required: true, min: 1, validate: Number.isInteger },
  addedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Cart', schema);
