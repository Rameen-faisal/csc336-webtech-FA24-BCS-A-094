const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

const N = 94;
const Q = (N % 5) + 3;
const T = N * 100;
const SHIPPING = 250;

router.get('/', async (req, res) => {
  const cart = req.session.cart || [];
  const ids = cart.map((entry) => entry.productId);
  const products = await Product.find({ _id: { $in: ids } });

  const items = cart
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId);
      return product && { product, qty: entry.qty, lineTotal: product.price * entry.qty };
    })
    .filter(Boolean);

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= T ? 0 : SHIPPING;

  res.render('cart', {
    title: 'Cart',
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    remaining: T - subtotal,
  });
});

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