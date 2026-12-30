# Online Food Delivery API

REST API for managing menu items, carts and orders. Built with Node.js, Express and MongoDB through Mongoose.

## Run locally

Requirements are Node.js 20 or later, npm and a running MongoDB instance.

1. Run `npm install` from this directory.
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to your MongoDB connection string. Set `PORT` if needed.
3. Run `npm start`. The default port is 3000.
4. Use `npm run dev` for automatic restart when files change.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| POST | /api/foods | Create a food |
| GET | /api/foods | List foods |
| GET | /api/foods/:id | Get a food |
| PUT | /api/foods/:id | Update food fields |
| DELETE | /api/foods/:id | Delete a food |
| POST | /api/cart | Add a cart entry |
| GET | /api/cart/:userName | List a user's cart |
| PUT | /api/cart/:id | Update cart quantity |
| DELETE | /api/cart/:id | Remove a cart entry |
| POST | /api/orders | Place an order |
| GET | /api/orders | List orders |
| GET | /api/orders/:id | Get an order |
| PUT | /api/orders/:id/status | Update order status |

## Example request bodies

Create a food with `POST /api/foods`.

```json
{
  "itemName": "Rice bowl",
  "category": "Lunch",
  "price": 120,
  "availableQuantity": 10,
  "description": "Vegetable rice"
}
```

Use the returned food ID in the following examples.

Add a cart entry with `POST /api/cart`.

```json
{
  "userName": "Asha",
  "foodId": "REPLACE_WITH_FOOD_ID",
  "quantity": 2
}
```

Place an order with `POST /api/orders`.

```json
{
  "userName": "Asha",
  "deliveryAddress": "12 Main Street",
  "items": [
    { "foodId": "REPLACE_WITH_FOOD_ID", "quantity": 2 }
  ]
}
```

Update status with `PUT /api/orders/:id/status`.

```json
{ "orderStatus": "Out for Delivery" }
```

The other allowed update is `Delivered`. New orders start as `Placed`. Prices and totals are calculated on the server. Order items retain the food name and price at purchase time. Ordering does not automatically clear the cart.

## Validation and stock

Food names and categories are required. Prices must be positive and stock must be a nonnegative integer. Cart and order quantities must be positive integers. Cart entries check current availability without reserving stock.

Order placement decrements each food's stock conditionally. If a later reservation or order creation fails, the API attempts to restore earlier reservations. This works with standalone MongoDB, though a process crash during placement can leave stock needing reconciliation. A production deployment requiring atomic multi-document orders should use MongoDB transactions on a replica set.

Responses use 200 for successful reads and updates, 201 for creation, 400 for invalid input or insufficient stock, 404 for missing resources and 500 for unexpected errors.

## Testing

Import `FoodDelivery.postman_collection.json` into Postman. Start the API, set the collection's `baseUrl` variable if needed, and run the collection in order. The requests save IDs for subsequent requests and include response status checks. The collection creates and deletes a sample food and cart entry, and leaves the sample order in the database.

For automated integration tests, run `npm test` with MongoDB running. Set `MONGODB_TEST_URI` to override the default local connection on port 27017. Tests use a unique temporary database and drop it after the run.

## Project structure

```text
src/
  models/        Food, Cart and Order schemas
  controllers/   Request handling and application logic
  routes/        Endpoint definitions
  middleware/    Shared validation and error handling
  app.js         Express application
  server.js      Database connection and server startup
tests/           API integration tests
```
