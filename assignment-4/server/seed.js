const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const connectDB = require('./db');
const Product = require('./models/Product');

async function main() {
  await connectDB();

  const products = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'data', 'products.seed.json'), 'utf8')
  );

  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log('Products loaded: ' + products.length);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
