const express = require('express');
const router = express.Router();

const { check, body, query, param } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery } = require('@middlewares');
const { publicCategoryController } = require('@controllers');

//#region //==== Validations ====/
const treeValidation = query('status')
	.optional({ checkFalsy: true })
	.not()
	.isEmpty()
	.withMessage('Please enter a valid status filter')
	.bail()
	.isIn(['true', 'false'])
	.withMessage('Status must be either "true" or "false"');

const categoryIdValidation = param('id').isString().withMessage('Please enter a valid category id');

//#endregion

router.get('/tree', [treeValidation], validateReqBody, publicCategoryController.listTree);
router.get('/all', publicCategoryController.getAllCategories);
router.get('/list-basic', publicCategoryController.listAllCategoriesForList);
router.get('/details/:id', validateReqParams('id'), categoryIdValidation, validateReqBody, publicCategoryController.getCategoryById);

module.exports = router;
