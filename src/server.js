require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

async function start() {
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI in .env');
  await mongoose.connect(process.env.MONGODB_URI);
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Food Delivery API listening on port ${port}`));
}
start().catch(err => {
  console.error(err.message);
  process.exitCode = 1;
});
