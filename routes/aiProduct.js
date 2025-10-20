const express = require('express');
const router = express.Router();
const { check, body, param } = require('express-validator');
const { validateReqBody, validateReqParams, validateReqQuery } = require('@middlewares');
const { aiProductController } = require('@controllers');

// Validation rules
const companyNameValidation = body('companyName')
	.notEmpty()
	.withMessage('Company name is required')
	.isLength({ min: 2, max: 100 })
	.withMessage('Company name must be between 2 and 100 characters');

const websiteUrlValidation = body('websiteUrl')
	.notEmpty()
	.withMessage('Website URL is required')
	.isURL()
	.withMessage('Website URL must be a valid URL');

const productIdValidation = param('id')
	.isString()
	.withMessage('Product ID must be a string')
	.notEmpty()
	.withMessage('Product ID is required');

const pageValidation = check('page')
	.optional()
	.isInt({ min: 1 })
	.withMessage('Page must be a positive integer');

const limitValidation = check('limit')
	.optional()
	.isInt({ min: 1, max: 100 })
	.withMessage('Limit must be between 1 and 100');

const statusValidation = check('status')
	.optional()
	.isIn(['pending', 'auto_approved', 'needs_review', 'requires_manual_entry', 'rejected'])
	.withMessage('Invalid AI status');

// Routes

/**
 * @route   POST /api/ai-products/submit
 * @desc    Submit product for AI processing
 * @access  Private (Admin)
 */
router.post('/submit', 
	[companyNameValidation, websiteUrlValidation, validateReqBody],
	aiProductController.submitProduct
);

/**
 * @route   GET /api/ai-products/:id/status
 * @desc    Get AI processing status for a product
 * @access  Private (Admin)
 */
router.get('/:id/status',
	[productIdValidation, validateReqParams('id')],
	aiProductController.getProcessingStatus
);

/**
 * @route   POST /api/ai-products/:id/approve
 * @desc    Approve AI-generated product
 * @access  Private (Admin)
 */
router.post('/:id/approve',
	[productIdValidation, validateReqParams('id')],
	aiProductController.approveProduct
);

/**
 * @route   POST /api/ai-products/:id/reject
 * @desc    Reject AI-generated product
 * @access  Private (Admin)
 */
router.post('/:id/reject',
	[productIdValidation, validateReqParams('id')],
	aiProductController.rejectProduct
);

/**
 * @route   GET /api/ai-products/needing-review
 * @desc    Get products needing AI review
 * @access  Private (Admin)
 */
router.get('/needing-review',
	[pageValidation, limitValidation, validateReqQuery],
	aiProductController.getProductsNeedingReview
);

/**
 * @route   GET /api/ai-products/ai-generated
 * @desc    Get AI-generated products
 * @access  Private (Admin)
 */
router.get('/ai-generated',
	[pageValidation, limitValidation, statusValidation, validateReqQuery],
	aiProductController.getAIGeneratedProducts
);

/**
 * @route   POST /api/ai-products/:id/regenerate-images
 * @desc    Regenerate images for a product
 * @access  Private (Admin)
 */
router.post('/:id/regenerate-images',
	[productIdValidation, validateReqParams('id')],
	aiProductController.regenerateImages
);

module.exports = router;
