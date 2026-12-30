const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../src/app');

let server, base;
const dbName = `food_api_test_${process.pid}_${Date.now()}`;
async function request(method, path, body) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  return { status: response.status, data: await response.json() };
}
before(async () => {
  await mongoose.connect(process.env.MONGODB_TEST_URI || 'mongodb://127.0.0.1:27017', { dbName });
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  if (mongoose.connection.readyState === 1) await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('food, cart and order lifecycle', async () => {
  let r = await request('POST', '/api/foods', { itemName: 'Rice bowl', category: 'Lunch', price: 120, availableQuantity: 8 });
  assert.equal(r.status, 201);
  const foodId = r.data._id;
  assert.equal((await request('GET', '/api/foods')).status, 200);
  assert.equal((await request('GET', '/api/foods/' + foodId)).data.itemName, 'Rice bowl');
  assert.equal((await request('PUT', '/api/foods/' + foodId, { description: 'Vegetable rice' })).status, 200);
  assert.equal((await request('POST', '/api/foods', { itemName: 'Invalid', category: 'Lunch', price: 0, availableQuantity: 1 })).status, 400);
  assert.equal((await request('GET', '/api/foods/not-an-id')).status, 400);
  assert.equal((await request('GET', '/api/foods/000000000000000000000000')).status, 404);
  r = await request('POST', '/api/cart', { userName: 'Asha', foodId, quantity: 2 });
  assert.equal(r.status, 201);
  const cartId = r.data._id;
  r = await request('GET', '/api/cart/Asha');
  assert.equal(r.data[0].foodId.itemName, 'Rice bowl');
  assert.equal((await request('PUT', '/api/cart/' + cartId, { quantity: 3 })).status, 200);
  assert.equal((await request('PUT', '/api/cart/' + cartId, { quantity: 99 })).status, 400);
  assert.equal((await request('DELETE', '/api/cart/' + cartId)).status, 200);
  r = await request('POST', '/api/orders', { userName: 'Asha', deliveryAddress: '12 Main Street', items: [{ foodId, quantity: 2 }, { foodId, quantity: 1 }] });
  assert.equal(r.status, 201);
  assert.equal(r.data.totalAmount, 360);
  assert.equal(r.data.orderStatus, 'Placed');
  const orderId = r.data._id;
  assert.equal((await request('GET', '/api/foods/' + foodId)).data.availableQuantity, 5);
  assert.equal((await request('GET', '/api/orders')).status, 200);
  assert.equal((await request('GET', '/api/orders/' + orderId)).status, 200);
  assert.equal((await request('PUT', '/api/orders/' + orderId + '/status', { orderStatus: 'Out for Delivery' })).status, 200);
  assert.equal((await request('PUT', '/api/orders/' + orderId + '/status', { orderStatus: 'Delivered' })).data.orderStatus, 'Delivered');
  assert.equal((await request('PUT', '/api/orders/' + orderId + '/status', { orderStatus: 'Unknown' })).status, 400);
  assert.equal((await request('POST', '/api/orders', { userName: 'Asha', deliveryAddress: '12 Main Street', items: [{ foodId, quantity: 1 }, { foodId: '000000000000000000000000', quantity: 1 }] })).status, 404);
  assert.equal((await request('GET', '/api/foods/' + foodId)).data.availableQuantity, 5);
  assert.equal((await request('DELETE', '/api/foods/' + foodId)).status, 200);
});
