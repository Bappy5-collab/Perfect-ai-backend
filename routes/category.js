const express = require('express');
const router = express.Router();

const { check, body, query } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery, validatePagination, s3Storage } = require('@middlewares');
const { categoryController } = require('@controllers');
const { storageFilePathBuilder } = require('@utils/fs');

//#region //==== Validations ====/

const treeValidation = query('status')
	.optional({ checkFalsy: true })
	.not()
	.isEmpty()
	.withMessage('Please enter a valid status filter')
	.bail()
	.isIn(['true', 'false'])
	.withMessage('Status must be either "true" or "false"');

const categoryNameValidation = body('name').isString().withMessage('Please enter a valid category name');
const categorySlugValidation = body('slug').isString().withMessage('Please enter a valid category slug');
const categoryLevelValidation = body('level').isInt().withMessage('Please enter a valid category level');
const categoryParentIdValidation = body('parentId')
	.optional({ checkFalsy: true })
	.not()
	.isEmpty()
	.withMessage('Please select parent category')
	.bail()
	.isString()
	.withMessage('Please enter a valid parent category id');


const categoryDescriptionValidation = body('description')
	.optional({ checkFalsy: true })
	.not()
	.isEmpty()
	.withMessage('Please enter description')
	.bail()
	.isString()
	.withMessage('Please enter a valid category description');
const categoryImageValidation = body('image')
	.optional()
	.isString()
	.withMessage('Please enter a valid category image path');

const categoryColorValidation = body('color')
	.optional()
	.isString()
	.withMessage('Please enter a valid category color');

const categoryStatusValidation = body('status')
	.optional()
	.isString()
	.withMessage('Please enter a valid category status');

const categoryOrderValidation = body('order')
	.optional()
	.isInt({ min: 0 })
	.withMessage('Please enter a valid category order (non-negative integer)');

const categoryMetaTitleValidation = body('metaTitle')
	.optional()
	.isString()
	.withMessage('Please enter a valid meta title');

const categoryMetaDescriptionValidation = body('metaDescription')
	.optional()
	.isString()
	.withMessage('Please enter a valid meta description');

//#endregion
//#region //==== configure upload files middlewares ====//
const categoryImageConfig = {
	filePathBuilder: storageFilePathBuilder({ baseFolder: 'categories' }),
	maxFileSizeInMB: 5, // 5MB
	allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

const uploadCategoryImage = s3Storage(categoryImageConfig);
//#endregion

//#region //==== Main Category ====/
router.get('/tree', [treeValidation], validateReqBody, categoryController.listTree);

router.get('/list-basic', categoryController.listAllCategoriesForList);

router.post(
	'/create',
	[
		categoryNameValidation,
		categoryLevelValidation,
		categoryParentIdValidation,
		categoryDescriptionValidation,
		categorySlugValidation,
		categoryColorValidation,
		categoryStatusValidation,
		categoryOrderValidation,
		categoryMetaTitleValidation,
		categoryMetaDescriptionValidation,
	],
	validateReqBody,
	categoryController.create
);

router.post(
	'/update/:categoryID',
	validateReqParams('categoryID'),
	[
		categoryNameValidation,
		categoryDescriptionValidation,
		categoryImageValidation,
		categorySlugValidation,
		categoryColorValidation,
		categoryStatusValidation,
		categoryOrderValidation,
		categoryMetaTitleValidation,
		categoryMetaDescriptionValidation,
	],
	validateReqBody,
	categoryController.update
);

router.delete(
	'/delete/:categoryID',
	validateReqParams('categoryID'),
	validateReqBody,
	categoryController.deleteCategory
);

router.post('/upload-image', uploadCategoryImage.single('image'), categoryController.uploadImage);
//#endregion

module.exports = router;
