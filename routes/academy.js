const express = require('express');
const router = express.Router();

const { check, body, query, param } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery, validatePagination, s3Storage } = require('@middlewares');
const { academyController } = require('@controllers');
const { storageFilePathBuilder } = require('@utils/fs');

//#region //==== configure upload files middlewares ====//
const academyImageConfig = {
	filePathBuilder: storageFilePathBuilder({ baseFolder: 'academy' }),
	maxFileSizeInMB: 5, // 5MB
	allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

const uploadAcademyImage = s3Storage(academyImageConfig);
//#endregion

//#region //==== Validations ====/
const academyIdValidation = param('id').isString().withMessage('Please enter a valid academy item id');
const academyTitleValidation = body('title').isString().withMessage('Please enter a valid academy item title');

const academyStatusValidation = check('status')
	.isIn(['all', 'draft', 'published', 'scheduled', 'archived'])
	.withMessage('Please enter a valid academy item status (draft, published, scheduled, archived)');

const academyIsFeaturedValidation = body('isFeatured')
	.isBoolean()
	.withMessage('Please enter a valid academy item isFeatured value (true, false)');

const academyAllowCommentsValidation = body('allowComments')
	.isBoolean()
	.withMessage('Please enter a valid academy item allowComments value (true, false)');

const academyImageValidation = body('image').isString().withMessage('Please enter a valid academy item image path');
const academyCategoryValidation = body('category').isString().withMessage('Please enter a valid category id');
const academyTypeValidation = body('academyType')
	.isIn(['course', 'tutorial', 'guide', 'general'])
	.withMessage('Please enter a valid academy item type (course, tutorial, guide, general)');
const academyContentValidation = body('content')
	.optional()
	.isString()
	.withMessage('Please enter a valid academy item content');
const academyTagsValidation = body('tags')
	.optional()
	.isArray()
	.withMessage('Please enter a valid academy item tags (array)');

	const academyReadTimeValidation = body('readTime').isInt().withMessage('Please enter a valid academy item read time in number of minutes');

	const academyPublishDateWithStatusValidation = body('publishDate')
	.custom((value, { req }) => {
		const status = req.body?.status;
		if (typeof status === 'undefined' || status === null || status === '') {
			return true;
		}

		if (status === 'scheduled') {
			if (!value) {
				throw new Error('Publish date is required when status is scheduled');
			}
			if (isNaN(new Date(value).getTime())) {
				throw new Error('Please enter a valid publish date');
			}
		}

		if (status === 'published' && value && new Date(value) < new Date()) {
			throw new Error('Publish date cannot be in the past');
		}

		return true;
	});



//#endregion

router.get('/list', [academyStatusValidation, validatePagination], validateReqBody, academyController.listAll);
router.get('/types/list', academyController.listAcademyTypes);

router.post('/upload-image', uploadAcademyImage.single('image'), academyController.uploadImage);

router.post('/create', [
	academyTitleValidation,
	academyStatusValidation,
	academyIsFeaturedValidation,
	academyAllowCommentsValidation,
	academyImageValidation,
	academyCategoryValidation,
	academyTypeValidation,
	academyContentValidation,
	academyTagsValidation,
	academyReadTimeValidation,
	academyPublishDateWithStatusValidation
], validateReqBody, academyController.createAcademy);

router.get('/details/:id', validateReqParams('id'), academyIdValidation, validateReqBody, academyController.getAcademyDetails);

router.post('/update/:id', validateReqParams('id'),  [
	academyIdValidation,
	academyTitleValidation,
	academyStatusValidation,
	academyIsFeaturedValidation,
	academyAllowCommentsValidation,
	academyImageValidation,
	academyCategoryValidation,
	academyTypeValidation,
	academyContentValidation,
	academyTagsValidation,
	academyReadTimeValidation,
	academyPublishDateWithStatusValidation
], validateReqBody, academyController.updateAcademy);


router.delete('/delete/:id', validateReqParams('id'), academyIdValidation, validateReqBody, academyController.deleteAcademy);
module.exports = router;
