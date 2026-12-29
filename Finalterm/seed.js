require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const N = 94;
const P = (N % 5) + 8;

const img = (id) => `https://images.unsplash.com/${id}?w=800&q=80&auto=format&fit=crop`;

const products = [
  { name: "Graphic Print T-Shirt", price: 1990, category: "Men", image: img("photo-1620799139507-2a76f79a2f4d"), description: "Soft cotton t-shirt with a bold front graphic print." },
  { name: "Cotton Polo Shirt", price: 2490, category: "Men", image: img("photo-1623658580851-3b25bf83b4ea"), description: "Breathable cotton polo with a ribbed collar." },
  { name: "Slim Fit Denim Jeans", price: 4290, category: "Men", image: img("photo-1714143136372-ddaf8b606da7"), description: "Slim fit stretch denim for everyday wear." },
  { name: "Pullover Hoodie", price: 4990, category: "Men", image: img("photo-1620799140188-3b2a02fd9a77"), description: "Warm fleece hoodie with a front pocket." },
  { name: "Denim Jacket", price: 5990, category: "Men", image: img("photo-1611312449408-fcece27cdbb7"), description: "Classic denim jacket with button front." },
  { name: "Canvas Sneakers", price: 3290, category: "Footwear", image: img("photo-1595950653106-6c9ebd614d3a"), description: "Lightweight canvas sneakers with a rubber sole." },
  { name: "Casual Everyday Wear", price: 2790, category: "Men", image: img("photo-1591047139829-d91aecb6caea"), description: "Comfortable casual wear for daily use." },
  { name: "Women's Casual Top", price: 2290, category: "Women", image: img("photo-1434389677669-e08b4cac3105"), description: "Relaxed casual top in soft fabric." },
  { name: "Classic Crew Tee", price: 1790, category: "Men", image: img("photo-1521572163474-6864f9cf17ab"), description: "Plain crew neck tee in pure cotton." },
  { name: "Casual Style Set", price: 3990, category: "Women", image: img("photo-1693443688057-85f57b872a3c"), description: "Matching casual set for a relaxed look." },
  { name: "Zip-Up Sweatshirt", price: 4490, category: "Women", image: img("photo-1620799140188-3b2a02fd9a77"), description: "Cosy sweatshirt for cool evenings." },
  { name: "Everyday Trainers", price: 3790, category: "Footwear", image: img("photo-1595950653106-6c9ebd614d3a"), description: "Cushioned trainers for all-day comfort." },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(products.slice(0, P));
    console.log(`Seeded ${P} products`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
