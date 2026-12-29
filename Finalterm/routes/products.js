const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

router.get('/', async (req, res) => {
  const products = await Product.find();
  res.render('index', { title: 'Home', products });
});

router.get('/products/:id', async (req, res) => {
  const { id } = req.params;
  const product = mongoose.isObjectIdOrHexString(id) ? await Product.findById(id) : null;

  if (!product) {
    return res.status(404).render('404', { title: 'Not found', message: 'Product not found' });
  }
  res.render('product', { title: product.name, product });
});

module.exports = router;
