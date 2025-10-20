
const express = require('express');
const router = express.Router();

const product = require('./product');
const category = require('./category');
const article = require('./article');
const academy = require('./academy');
const admin = require('./admin');

router.use('/products', product);
router.use('/categories', category);
router.use('/articles', article);
router.use('/academy', academy);
router.use('/admins', admin);

module.exports = router;
