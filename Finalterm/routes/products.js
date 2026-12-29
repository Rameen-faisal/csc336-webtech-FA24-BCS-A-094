const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { title: 'Home' });
});

router.get('/products/:id', (req, res) => {
  res.render('product', { title: 'Product' });
});

module.exports = router;
