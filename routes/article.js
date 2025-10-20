const express = require('express');
const router = express.Router();

const { check, body, query, param } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery, validatePagination, s3Storage } = require('@middlewares');
const { articleController } = require('@controllers');
const { storageFilePathBuilder } = require('@utils/fs');

//#region //==== configure upload files middlewares ====//
const articleImageConfig = {
	filePathBuilder: storageFilePathBuilder({ baseFolder: 'articles' }),
	maxFileSizeInMB: 5, // 5MB
	allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

const uploadArticleImage = s3Storage(articleImageConfig);
//#endregion

//#region //==== Validations ====/
const articleIdValidation = param('id').isString().withMessage('Please enter a valid article id');
const articleSlugValidation = param('slug').isString().withMessage('Please enter a valid article slug');
const articleTitleValidation = body('title').isString().withMessage('Please enter a valid article title');

const articleStatusValidation = check('status')
	.isIn(['all', 'draft', 'published', 'scheduled', 'archived'])
	.withMessage('Please enter a valid article status (draft, published, scheduled, archived)');

const articleIsFeaturedValidation = body('isFeatured')
	.isBoolean()
	.withMessage('Please enter a valid article isFeatured value (true, false)');

const articleAllowCommentsValidation = body('allowComments')
	.isBoolean()
	.withMessage('Please enter a valid article allowComments value (true, false)');

const articleImageValidation = body('image').isString().withMessage('Please enter a valid article image path');
const articleCategoryValidation = body('category').isString().withMessage('Please enter a valid category id');
const articleTypeValidation = body('type')
	.isIn(['blog', 'news', 'product', 'general'])
	.withMessage('Please enter a valid article type (blog, news, product, general)');
const articleContentValidation = body('content')
	.optional()
	.isString()
	.withMessage('Please enter a valid article content');
const articleTagsValidation = body('tags')
	.optional()
	.isArray()
	.withMessage('Please enter a valid article tags (array)');

	const articleReadTimeValidation = body('readTime').isInt().withMessage('Please enter a valid article read time in number of minutes');

	const articlePublishDateWithStatusValidation = body('publishDate')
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

router.get('/list', [articleStatusValidation, validatePagination], validateReqBody, articleController.listAll);
router.get('/types/list', articleController.listArticleTypes);

router.post('/upload-image', uploadArticleImage.single('image'), articleController.uploadImage);

router.post('/create', [
	articleTitleValidation,
	articleStatusValidation,
	articleIsFeaturedValidation,
	articleAllowCommentsValidation,
	articleImageValidation,
	articleCategoryValidation,
	articleTypeValidation,
	articleContentValidation,
	articleTagsValidation,
	articleReadTimeValidation,
	articlePublishDateWithStatusValidation
], validateReqBody, articleController.createArticle);

router.get('/details/:id', validateReqParams('id'), articleIdValidation, validateReqBody, articleController.getArticleDetails);
router.get('/details/slug/:slug', validateReqParams('slug'), articleSlugValidation, validateReqBody, articleController.getArticleDetailsBySlug);

// New route for article likes
router.post('/like/:id', validateReqParams('id'), articleIdValidation, validateReqBody, articleController.toggleArticleLike);

router.post('/update/:id', validateReqParams('id'),  [
	articleIdValidation,
	articleTitleValidation,
	articleStatusValidation,
	articleIsFeaturedValidation,
	articleAllowCommentsValidation,
	articleImageValidation,
	articleCategoryValidation,
	articleTypeValidation,
	articleContentValidation,
	articleTagsValidation,
	articleReadTimeValidation,
	articlePublishDateWithStatusValidation
], validateReqBody, articleController.updateArticle);


router.delete('/delete/:id', validateReqParams('id'), articleIdValidation, validateReqBody, articleController.deleteArticle);
module.exports = router;
