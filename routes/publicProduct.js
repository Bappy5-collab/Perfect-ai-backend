const express = require('express');
const router = express.Router();
const { check, body, param } = require('express-validator');
const { validateReqBody, validateReqParams, validatePagination } = require('@middlewares');
const { publicProductController } = require('@controllers');

//#region //==== Validations ====/
const productIDValidation = param('productID').isString().withMessage('Please enter a valid product id');

//#endregion

// Main public endpoints
router.get('/list', validatePagination, validateReqBody, publicProductController.listAll);
router.get('/details/:productID', validateReqParams('productID'), productIDValidation, validateReqBody, publicProductController.details);

// Filtering endpoints (public access)
router.get('/category/:categoryId', publicProductController.getByCategory);
router.get('/subcategory/:subCategoryId', publicProductController.getBySubCategory);
router.get('/subsubcategory/:subsubCategoryId', publicProductController.getBySubSubCategory);
router.get('/seller/:sellerId', publicProductController.getBySeller);
router.get('/platform/:platform', publicProductController.getByPlatform);
router.get('/audience/:audience', publicProductController.getByTargetAudience);
router.get('/language/:language', publicProductController.getByLanguage);

module.exports = router;
