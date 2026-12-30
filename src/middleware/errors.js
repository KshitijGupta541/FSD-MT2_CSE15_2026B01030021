const mongoose = require('mongoose');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
function requireId(id) {
  if (!mongoose.isObjectIdOrHexString(id)) throw new HttpError(400, 'Invalid ID');
}
function pick(body, fields) {
  return Object.fromEntries(fields.filter(k => Object.hasOwn(body || {}, k)).map(k => [k, body[k]]));
}
function requireText(value, name) {
  if (typeof value !== 'string' || !value.trim()) throw new HttpError(400, `${name} is required`);
  return value.trim();
}
function requireQuantity(value) {
  if (!Number.isSafeInteger(value) || value < 1) throw new HttpError(400, 'Quantity must be a positive integer');
  return value;
}
function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}
module.exports = { HttpError, requireId, pick, requireText, requireQuantity, errorHandler };
