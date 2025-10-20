const express = require('express');
const router = express.Router();

const publicProduct = require('./publicProduct');
const publicCategory = require('./publicCategory');
const publicArticle = require('./publicArticle');
const publicAcademy = require('./publicAcademy');

router.use('/products', publicProduct);
router.use('/categories', publicCategory);
router.use('/articles', publicArticle);
router.use('/academy', publicAcademy);

module.exports = router;
