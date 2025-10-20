const express = require('express');
const router = express.Router();

const { check, body, query, param } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery, validatePagination } = require('@middlewares');
const { publicAcademyController } = require('@controllers');

//#region //==== Validations ====/
const academyIdValidation = param('id').isString().withMessage('Please enter a valid academy item id');

const academyStatusValidation = check('status')
	.optional()
	.isIn(['all', 'draft', 'published', 'scheduled', 'archived'])
	.withMessage('Please enter a valid academy item status (draft, published, scheduled, archived)');

//#endregion

router.get('/list', [academyStatusValidation, validatePagination], validateReqBody, publicAcademyController.listAll);
router.get('/all', [academyStatusValidation], validateReqBody, publicAcademyController.getAllAcademyItems);
router.get('/types/list', publicAcademyController.listAcademyTypes);
router.get('/details/:id', validateReqParams('id'), academyIdValidation, validateReqBody, publicAcademyController.getAcademyDetails);

module.exports = router;
