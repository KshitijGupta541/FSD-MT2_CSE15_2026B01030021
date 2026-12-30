const mongoose = require('mongoose');

const foodSchema = new mongoose.Schema({
  itemName: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  price: { type: Number, required: true, min: Number.MIN_VALUE },
  availableQuantity: { type: Number, required: true, min: 0, validate: Number.isInteger },
  description: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now, immutable: true }
});

module.exports = mongoose.model('Food', foodSchema);
