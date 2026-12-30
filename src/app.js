const express = require('express');
const { HttpError, errorHandler } = require('./middleware/errors');
const app = express();
app.use(express.json());
app.get(['/', '/api'], (req, res) => {
  res.json({
    message: 'Food Delivery API is running',
    endpoints: {
      foods: '/api/foods',
      cart: '/api/cart/:userName',
      orders: '/api/orders'
    }
  });
});
app.use('/api/foods', require('./routes/foodRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use((req, res, next) => next(new HttpError(404, 'Route not found')));
app.use(errorHandler);
module.exports = app;
