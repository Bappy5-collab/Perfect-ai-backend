const express = require('express');
const router = express.Router();
const { check, body, query } = require('express-validator');
const { validateReqBody, validateReqQuery } = require('@middlewares');
const { webScrapingController } = require('@controllers');

// Validation rules
const websiteUrlValidation = body('websiteUrl')
	.notEmpty()
	.withMessage('Website URL is required')
	.isURL()
	.withMessage('Website URL must be a valid URL');

const companyNameValidation = body('companyName')
	.optional()
	.isString()
	.withMessage('Company name must be a string')
	.isLength({ min: 2, max: 100 })
	.withMessage('Company name must be between 2 and 100 characters');

const websiteUrlQueryValidation = query('websiteUrl')
	.notEmpty()
	.withMessage('Website URL is required')
	.isURL()
	.withMessage('Website URL must be a valid URL');

// Routes

/**
 * @route   POST /api/web-scraping/extract
 * @desc    Extract comprehensive data from multiple URLs
 * @access  Private (Admin)
 */
router.post('/extract', 
	[websiteUrlValidation, companyNameValidation, validateReqBody],
	webScrapingController.extractData
);

/**
 * @route   POST /api/web-scraping/extract-pricing
 * @desc    Extract only pricing data from pricing URLs
 * @access  Private (Admin)
 */
router.post('/extract-pricing', 
	[websiteUrlValidation, companyNameValidation, validateReqBody],
	webScrapingController.extractPricing
);

/**
 * @route   POST /api/web-scraping/extract-about
 * @desc    Extract only about data from about URLs
 * @access  Private (Admin)
 */
router.post('/extract-about', 
	[websiteUrlValidation, companyNameValidation, validateReqBody],
	webScrapingController.extractAbout
);

/**
 * @route   POST /api/web-scraping/extract-features
 * @desc    Extract only features data from features URLs
 * @access  Private (Admin)
 */
router.post('/extract-features', 
	[websiteUrlValidation, companyNameValidation, validateReqBody],
	webScrapingController.extractFeatures
);

/**
 * @route   POST /api/web-scraping/extract-images
 * @desc    Extract only images from website
 * @access  Private (Admin)
 */
router.post('/extract-images', 
	[websiteUrlValidation, companyNameValidation, validateReqBody],
	webScrapingController.extractImages
);

/**
 * @route   POST /api/web-scraping/extract-product-format
 * @desc    Extract data and transform to DynamoDB product format
 * @access  Private (Admin)
 */
router.post('/extract-product-format', 
	[websiteUrlValidation, companyNameValidation, validateReqBody],
	webScrapingController.extractProductFormat
);

/**
 * @route   GET /api/web-scraping/url-variations
 * @desc    Get URL variations for a website
 * @access  Private (Admin)
 */
router.get('/url-variations', 
	[websiteUrlQueryValidation, validateReqQuery],
	webScrapingController.getUrlVariations
);

module.exports = router;