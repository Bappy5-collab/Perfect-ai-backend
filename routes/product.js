const express = require('express');
const router = express.Router();
const { check, body } = require('express-validator');
const { validateReqBody, validateReqParams, s3Storage, validatePagination } = require('@middlewares');
const { productController } = require('@controllers');
const { storageFilePathBuilder } = require('@utils/fs');

//#region //==== Validations ====/
const productIDValidation = check('productID').isString().withMessage('Please enter a valid product id');
const productNameValidation = body('name').isString().withMessage('Please enter a valid product name');
const productDescriptionValidation = body('description')
	.isString()
	.withMessage('Please enter a valid product description');
const productCategoryIDValidation = body('categoryId')
	.optional()
	.isString()
	.withMessage('Please enter a valid category id');
const productImageValidation = body('image').optional().isString().withMessage('Please enter a valid product image');

//#endregion

//#region //==== configure upload files middlewares ====//

const productMainImageConfig = {
	filePathBuilder: storageFilePathBuilder({ baseFolder: 'products' }),
	maxFileSizeInMB: 5, // 5MB
	allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/webp'],
};

const productScreenshotsConfig = {
	filePathBuilder: storageFilePathBuilder({ baseFolder: 'products', subFolder: 'screenshots' }),
	maxFileSizeInMB: 5, // 5MB
	allowedTypes: ['image/jpeg', 'image/png'],
};

const productVideoConfig = {
	filePathBuilder: storageFilePathBuilder({ baseFolder: 'products', subFolder: 'videos' }),
	maxFileSizeInMB: 50, // 50MB
	allowedTypes: ['video/mp4', 'video/webm'],
};

const uploadMainImage = s3Storage(productMainImageConfig);
const uploadScreenshots = s3Storage(productScreenshotsConfig);
const uploadVideo = s3Storage(productVideoConfig);
//#endregion

// Main CRUD operations
router.get('/list', validatePagination, validateReqBody, productController.listAll);

router.post(
	'/create',
	[productNameValidation, productDescriptionValidation, productCategoryIDValidation],
	validateReqBody,
	productController.addOne
);

router.get('/details/:productID', validateReqParams('productID'), productController.details);

router.put(
	'/update/:productID',
	[productIDValidation, productNameValidation, productDescriptionValidation, productCategoryIDValidation],
	validateReqBody,
	validateReqParams('productID'),
	productController.updateOne
);

router.delete('/delete/:productID', validateReqParams('productID'), productController.deleteOne);

// Filtering endpoints
router.get('/category/:categoryId', productController.getByCategory);
router.get('/subcategory/:subCategoryId', productController.getBySubCategory);
router.get('/subsubcategory/:subsubCategoryId', productController.getBySubSubCategory);
router.get('/seller/:sellerId', productController.getBySeller);
router.get('/platform/:platform', productController.getByPlatform);
router.get('/audience/:audience', productController.getByTargetAudience);
router.get('/language/:language', productController.getByLanguage);
router.get('/status/:status', productController.getByStatus);

// File upload endpoints
router.post('/upload-image', uploadMainImage.single('image'), productController.uploadMainImage);
router.post('/upload-main-image', uploadMainImage.single('image'), productController.uploadMainImage);
router.post('/upload-screenshots', uploadScreenshots.array('images', 5), productController.uploadScreenshots);
router.post('/upload-video', uploadVideo.single('video'), productController.uploadVideo);

module.exports = router;

