const { check, validationResult } = require('express-validator');
const { sendResponseMsg, sendResponse } = require('@utils/common');

/**
 * Processes nested validation errors and populates the error object with error messages.
 *
 * @param {Array} nestedErrors - An array of nested error objects or arrays of errors.
 * @param {Object} error - The error object to populate with error messages.
 *
 * If a nested error is an array, the function recursively processes it.
 * Otherwise, it extracts the error message and associates it with the parameter or path key in the error object.
 */
const processNestedErrors = (nestedErrors, error) => {
	nestedErrors.forEach(nested => {
		if (Array.isArray(nested)) {
			processNestedErrors(nested, error);
		} else {
			const key = nested.param || nested.path || 'general';
			error[key] = nested.msg;
		}
	});
};

/**
 * Middleware to validate the request body using `express-validator`.
 *
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {Function} next - Express next middleware function.
 *
 * @returns {void}
 *
 * @example
 * const { check } = require('express-validator');
 * const validateReqBody = require('./validateReqBody');
 *
 * app.post('/example', [
 *   check('email').isEmail().withMessage('Invalid email'),
 *   check('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
 *   validateReqBody,
 * ], (req, res) => {
 *   res.send('Request body is valid');
 * });
 */
const validateReqBody = (req, res, next) => {
	const errors = validationResult(req);
	if (errors.isEmpty()) {
		return next();
	}

	const error = {};

	errors.array().forEach(err => {
		// Handle alternative_grouped or regular errors with nestedErrors
		if (err.nestedErrors) {
			processNestedErrors(err.nestedErrors, error);
			return;
		}

		// Handle regular errors
		const key = err.param || err.path || 'general';
		error[key] = err.msg;
	});

	return sendResponse(res, 422, { error, success: false });
};

/**
 * Middleware to validate a specific route parameter in the request.
 *
 * @param {string} paramName - The name of the route parameter to validate.
 * @returns {Function} Middleware function for Express.
 *
 * @example
 * const validateReqParams = require('./validateReqParams');
 *
 * app.get('/example/:userId', validateReqParams('userId'), (req, res) => {
 *   res.send(`User ID: ${req.params.userId}`);
 * });
 */
const validateReqParams = paramName => {
	return (req, res, next) => {
		try {
			const paramValue = req.params[paramName];
			if (
				!paramValue ||
				typeof paramValue !== 'string' ||
				paramValue.trim() === '' ||
				paramValue === `:${paramName}` ||
				paramValue === paramName
			) {
				return sendResponseMsg(res, `${paramName} value is required`, false, 400);
			}
			next();
		} catch (error) {
			return sendResponseMsg(res, `Error validating parameter: ${paramName}`, false, 500);
		}
	};
};

/**
 * Middleware to validate a specific query parameter in the request.
 *
 * @param {string} queryName - The name of the query parameter to validate.
 * @param {Object} [options={}] - Additional options for validation.
 * @param {Function} [options.skipCondition] - A function that takes the request object and returns a boolean. If `true`, skips validation.
 * @param {string} [options.skipFlag='skipValidation'] - A custom flag set on the request object when validation is skipped.
 * @returns {Function} Middleware function for Express.
 *
 * @example
 * const validateReqQuery = require('./validateReqQuery');
 *
 * app.get('/example', validateReqQuery('code', {
 *   skipCondition: (req) => req.useOCR === false,
 *   skipFlag: 'skipCodeValidation',
 * }), (req, res) => {
 *   if (req.skipCodeValidation) {
 *     return res.send('Validation skipped');
 *   }
 *   res.send(`Query parameter code: ${req.query.code}`);
 * });
 */
const validateReqQuery = (queryName, options = {}) => {
	return function (req, res, next) {
		try {
			// Skip validation if the skip condition is met
			if (options.skipCondition && options.skipCondition(req)) {
				req[options.skipFlag || 'skipValidation'] = true;
				return next();
			}

			// Validate the query parameter
			const queryValue = req.query[queryName];
			if (!queryValue || queryValue.trim() === '') {
				return sendResponseMsg(res, `${queryName} is required`, false, 400);
			}

			next();
		} catch (error) {
			console.error(`Error validating query parameter: ${queryName}`, error);
			return sendResponseMsg(res, 'Internal server error', false, 500);
		}
	};
};

/**
 * Middleware to validate multiple query parameters in the request.
 *
 * @param {string[]} queryNames - List of query parameter names to validate.
 * @param {Object} [options={}] - Additional options for validation.
 * @returns {Function} Middleware function for Express.
 *
 * @example
 * const validateReqQueries = require('./validateReqQueries');
 *
 * app.get('/example', validateReqQueries(['code', 'filter']), (req, res) => {
 *   res.send('All required query parameters are present');
 * });
 */
const validateReqQueries = (queryNames, options = {}) => {
	return (req, res, next) => {
		try {
			const missingQueries = queryNames.filter(
				queryName => !req.query[queryName] || req.query[queryName].trim() === ''
			);

			if (missingQueries.length > 0) {
				return sendResponseMsg(res, `Missing query parameters: ${missingQueries.join(', ')}`, false, 400);
			}

			next();
		} catch (error) {
			console.error('Error validating query parameters:', error);
			return sendResponseMsg(res, 'Internal server error', false, 500);
		}
	};
};

/**
 * @description Middleware to validate pagination parameters in the request.
 *
 * @returns {Function} Middleware function for Express.
 *
 * works on GET /example?limit=10&page=1
 *
 * @example
 * const validatePagination = require('./validatePagination');
 *
 * app.get('/example', validatePagination, (req, res) => {
 *   res.send('Pagination parameters are valid');
 * });
 *
 *
 */
const validatePagination = [
	check('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(), // Sanitize to integer
	check('limit')
		.optional()
		.isInt({ min: 1, max: 100 })
		.withMessage('Limit must be a positive integer between 1 and 100')
		.toInt(), // Sanitize to integer
];

module.exports = {
	validateReqBody,
	validateReqQuery,
	validateReqParams,
	validateReqQueries,
	validatePagination,
};
