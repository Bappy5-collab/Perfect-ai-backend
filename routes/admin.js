const express = require('express');
const router = express.Router();
const { check, body, param } = require('express-validator');
const { validateReqBody, validateReqParams } = require('@middlewares');
const { adminController } = require('@controllers');

// Validation rules
const adminIdValidation = param('id').isString().withMessage('Please enter a valid admin ID');
const emailValidation = body('email').isEmail().withMessage('Please enter a valid email address');
const passwordValidation = body('password')
	.isLength({ min: 6 })
	.withMessage('Password must be at least 6 characters long');
const nameValidation = body('name')
	.isString()
	.isLength({ min: 2, max: 100 })
	.withMessage('Name must be between 2 and 100 characters');
const roleValidation = body('role')
	.optional()
	.isIn(['admin', 'super_admin', 'moderator'])
	.withMessage('Role must be one of: admin, super_admin, moderator');
const isEnabledValidation = body('isEnabled')
	.optional()
	.isBoolean()
	.withMessage('isEnabled must be a boolean value');

// Admin CRUD routes
router.post(
	'/create',
	[
		emailValidation,
		passwordValidation,
		nameValidation,
		roleValidation,
		isEnabledValidation
	],
	validateReqBody,
	adminController.createAdmin
);

router.get(
	'/:id',
	[adminIdValidation],
	validateReqParams,
	adminController.getAdminById
);

router.get(
	'/list',
	adminController.getAllAdmins
);

router.put(
	'/:id',
	[
		adminIdValidation,
		body('email').optional().isEmail().withMessage('Please enter a valid email address'),
		body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
		body('name').optional().isString().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters'),
		roleValidation,
		isEnabledValidation
	],
	validateReqParams,
	validateReqBody,
	adminController.updateAdmin
);

router.delete(
	'/:id',
	[adminIdValidation],
	validateReqParams,
	adminController.deleteAdmin
);

router.patch(
	'/:id/toggle-status',
	[
		adminIdValidation,
		body('isEnabled').isBoolean().withMessage('isEnabled must be a boolean value')
	],
	validateReqParams,
	validateReqBody,
	adminController.toggleAdminStatus
);

// Profile routes (for current logged-in admin)
router.get(
	'/profile/me',
	adminController.getAdminProfile
);

router.put(
	'/profile/me',
	[
		body('email').optional().isEmail().withMessage('Please enter a valid email address'),
		body('password').optional().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
		body('name').optional().isString().isLength({ min: 2, max: 100 }).withMessage('Name must be between 2 and 100 characters')
	],
	validateReqBody,
	adminController.updateAdminProfile
);

module.exports = router;
