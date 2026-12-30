const express = require('express');
const { HttpError, errorHandler } = require('./middleware/errors');
const app = express();
app.use(express.json());
app.use('/api/foods', require('./routes/foodRoutes'));
app.use((req, res, next) => next(new HttpError(404, 'Route not found')));
app.use(errorHandler);
module.exports = app;
