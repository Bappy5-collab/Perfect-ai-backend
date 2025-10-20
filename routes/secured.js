const express = require('express');
const router = express.Router();
const management = require('./management');
const manageFilter = require('./manageFilter');
const aiProduct = require('./aiProduct');
const taxonomy = require('./taxonomy');
const webScraping = require('./webScraping');
const { authenticate } = require('@middlewares');

router.use(authenticate);

router.use('/management', management);
router.use('/manage-filter', manageFilter);
router.use('/ai-products', aiProduct);
router.use('/taxonomy', taxonomy);
router.use('/web-scraping', webScraping);

module.exports = router;
