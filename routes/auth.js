const express = require('express');
const router = express.Router();
const { check, body } = require('express-validator');
const { validateReqBody } = require('@middlewares');
const { authController } = require('@controllers');

const emailValidation = body('email').isEmail().withMessage('Enter a valid email address');

const passwordValidation = body('password')
	.not()
	.isEmpty()
	.isLength({ min: 8 })
	.withMessage(
		'Choose 8 or more characters with at least one number, one uppercase letter and one special character.'
	)
	.isStrongPassword()
	.withMessage(
		'Choose 8 or more characters with at least one number, one uppercase letter and one special character.'
	)
	.isString()
	.withMessage('Please enter a valid password');

const basicValidation = [emailValidation, passwordValidation];

router.post('/login', basicValidation, validateReqBody, authController.login);

module.exports = router;
