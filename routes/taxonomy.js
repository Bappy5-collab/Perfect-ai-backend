const express = require('express');
const router = express.Router();
const { check, body, param, query } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery } = require('@middlewares');
const { taxonomyController } = require('@controllers');

// Validation rules
const taxonomyValidation = body('taxonomy')
	.notEmpty()
	.withMessage('Taxonomy CSV string is required')
	.isString()
	.withMessage('Taxonomy must be a string');

const mainCategoryValidation = param('mainCategory')
	.isString()
	.withMessage('Main category must be a string')
	.notEmpty()
	.withMessage('Main category is required');

const searchQueryValidation = query('q')
	.notEmpty()
	.withMessage('Search query is required')
	.isLength({ min: 2 })
	.withMessage('Search query must be at least 2 characters');

const categoryValidation = body('mainCategory')
	.notEmpty()
	.withMessage('Main category is required')
	.isString()
	.withMessage('Main category must be a string');

const subCategoryValidation = body('subCategory')
	.notEmpty()
	.withMessage('Sub category is required')
	.isString()
	.withMessage('Sub category must be a string');

const subSubCategoryValidation = body('subSubCategory')
	.optional()
	.isString()
	.withMessage('Sub-sub category must be a string');

// Routes

/**
 * @route   GET /api/taxonomy
 * @desc    Get current taxonomy
 * @access  Private (Admin)
 */
router.get('/', taxonomyController.getTaxonomy);

/**
 * @route   PUT /api/taxonomy
 * @desc    Update taxonomy
 * @access  Private (Admin)
 */
router.put('/', 
	[taxonomyValidation, validateReqBody],
	taxonomyController.updateTaxonomy
);

/**
 * @route   POST /api/taxonomy/validate
 * @desc    Validate a category
 * @access  Private (Admin)
 */
router.post('/validate',
	[categoryValidation, subCategoryValidation, subSubCategoryValidation, validateReqBody],
	taxonomyController.validateCategory
);

/**
 * @route   GET /api/taxonomy/:mainCategory
 * @desc    Get categories by main category
 * @access  Private (Admin)
 */
router.get('/:mainCategory',
	[mainCategoryValidation, validateReqParams('mainCategory')],
	taxonomyController.getCategoriesByMain
);

/**
 * @route   GET /api/taxonomy/search
 * @desc    Search categories
 * @access  Private (Admin)
 */
router.get('/search',
	[searchQueryValidation, validateReqQuery],
	taxonomyController.searchCategories
);

/**
 * @route   GET /api/taxonomy/stats
 * @desc    Get taxonomy statistics
 * @access  Private (Admin)
 */
router.get('/stats', taxonomyController.getTaxonomyStats);

module.exports = router;
