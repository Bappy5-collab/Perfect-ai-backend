const express = require('express');
const router = express.Router();

const { check, body, query, param } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery, validatePagination } = require('@middlewares');
const { publicArticleController } = require('@controllers');

//#region //==== Validations ====/
const articleIdValidation = param('id').isString().withMessage('Please enter a valid article id');

const articleStatusValidation = check('status')
	.optional()
	.isIn(['all', 'draft', 'published', 'scheduled', 'archived'])
	.withMessage('Please enter a valid article status (draft, published, scheduled, archived)');

//#endregion

router.get('/list', [articleStatusValidation, validatePagination], validateReqBody, publicArticleController.listAll);
router.get('/all', [articleStatusValidation], validateReqBody, publicArticleController.getAllArticles);
router.get('/types/list', publicArticleController.listArticleTypes);
router.get('/details/:id', validateReqParams('id'), articleIdValidation, validateReqBody, publicArticleController.getArticleDetails);

// Public route for article likes
router.post('/like/:id', validateReqParams('id'), articleIdValidation, validateReqBody, publicArticleController.toggleArticleLike);

module.exports = router;
