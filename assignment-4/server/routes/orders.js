const express = require('express');
const Product = require('../models/Product');
const Order = require('../models/Order');
const requireAuth = require('../middleware/auth');

const router = express.Router();

const SHIPPING_FEE = 250;

const NAME_REGEX = /^[A-Za-z][A-Za-z\s.'-]{1,49}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
const PHONE_REGEX = /^(?:\+92[\s-]?|0)3\d{2}[\s-]?\d{7}$/;
const ADDRESS_REGEX = /^(?=.*[A-Za-z])[A-Za-z0-9\s.,#/-]{10,120}$/;

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const items = req.body && req.body.items;
    const customer = (req.body && req.body.customer) || {};

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }

    const name = String(customer.name || '').trim();
    const email = String(customer.email || '').trim();
    const phone = String(customer.phone || '').trim();
    const address = String(customer.address || '').trim();

    if (!NAME_REGEX.test(name) || !EMAIL_REGEX.test(email) || !PHONE_REGEX.test(phone) || !ADDRESS_REGEX.test(address)) {
      return res.status(400).json({ error: 'Please provide a valid name, email, phone and address.' });
    }

    const wanted = new Map();
    for (const line of items) {
      const productId = Number(line && line.productId);
      const quantity = Number(line && line.quantity);
      if (!Number.isInteger(productId) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        return res.status(400).json({ error: 'Each cart item needs a valid productId and a quantity from 1 to 99.' });
      }
      wanted.set(productId, Math.min(99, (wanted.get(productId) || 0) + quantity));
    }

    const ids = [...wanted.keys()];
    const found = await Product.find({ id: { $in: ids } });
    if (found.length !== ids.length) {
      return res.status(400).json({ error: 'One or more products in your cart no longer exist.' });
    }

    const lines = found.map((p) => ({
      productId: p.id,
      name: p.name,
      unitPrice: p.price,
      quantity: wanted.get(p.id)
    }));
    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
    const total = subtotal + SHIPPING_FEE;

    const order = await Order.create({
      user: req.user.id,
      customer: { name, email, phone, address },
      items: lines,
      subtotal,
      shipping: SHIPPING_FEE,
      total
    });

    res.status(201).json({
      id: order._id.toString(),
      createdAt: order.createdAt,
      subtotal,
      shipping: SHIPPING_FEE,
      total,
      items: lines
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
