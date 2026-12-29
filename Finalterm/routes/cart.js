const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

const N = 94;
const Q = (N % 5) + 3;

router.post('/add/:id', async (req, res) => {
  const { id } = req.params;
  const product = mongoose.isObjectIdOrHexString(id) ? await Product.findById(id) : null;

  if (!product) {
    return res.status(404).render('404', { title: 'Not found', message: 'Product not found' });
  }

  const back = req.get('Referrer') || '/';
  const qty = Number(req.body?.quantity ?? 1);

  if (!Number.isInteger(qty) || qty < 1) {
    req.flash('error', 'Please enter a valid quantity');
    return res.redirect(back);
  }

  if (product.stock < 1) {
    req.flash('error', `${product.name} is out of stock`);
    return res.redirect(back);
  }

  const cart = req.session.cart || [];
  const item = cart.find((entry) => entry.productId === id);
  const newQty = (item ? item.qty : 0) + qty;
  const limit = Math.min(Q, product.stock);

  if (newQty > limit) {
    req.flash('error', `You can only have ${limit} of ${product.name} in your cart`);
    return res.redirect(back);
  }

  if (item) {
    item.qty = newQty;
  } else {
    cart.push({ productId: id, qty: newQty });
  }

  req.session.cart = cart;
  req.flash('success', `${product.name} added to cart`);
  res.redirect(back);
});

module.exports = router;
