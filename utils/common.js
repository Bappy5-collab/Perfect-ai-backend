const slugify = require('slugify');
/**
 * Sends a JSON response with a specified status code and payload object.
 *
 * @param {import('express').Response} res - The Express response object.
 * @param {number|object} code - The HTTP status code (if not an integer, it assumes `code` is the payload object).
 * @param {object} [obj] - The payload object to send. Defaults to including a `success` property if not provided.
 *
 * @returns {<void>} Resolves after sending the response.
 *
 * @example
 * sendResponse(res, 201, { message: 'Created' });
 * sendResponse(res, { message: 'OK' });
 * sendResponse(res, 400, { message: 'Error in body', success: false });
 */
const sendResponse = (res, code, obj) => {
	if (!Number.isInteger(code)) {
		obj = code;
		code = 200;
	}
	if (!obj.hasOwnProperty('success')) {
		obj.success = true;
	}

	if (!res.headersSent) return res.status(code).json(obj);
};

/**
 * Sends a JSON response with a message and success status.
 *
 * @param {import('express').Response} res - The Express response object.
 * @param {string} message - The message to include in the response.
 * @param {boolean} [success=true] - Whether the response indicates success (default is `true`).
 * @param {number} [code=200] - The HTTP status code (default is 200).
 *
 * @returns {<void>} Resolves after sending the response.
 *
 * @example
 * sendResponseMsg(res, 'Operation completed successfully');
 * sendResponseMsg(res, 'Operation failed', false, 400);
 * sendResponseMsg(res, 'Server Crashed', false, 500);
 */
const sendResponseMsg = (res, message, success = true, code = 200) => {
	if (res && typeof res.status === 'function' && !res.headersSent) {
		return res.status(code).json({ message, success });
	} else {
		console.log('Response object:', res); // Debug log
		throw new Error('Invalid response object provided to sendResponseMsg');
	}
};


/**
 * Generates a slug from a given string name, ensuring it is unique by incrementing a counter
 * if a model is provided and a document with the same slug exists.
 *
 * @param {string} name - The string name to slugify.
 * @param {Object} [model] - Optional DynamoDB model to check if a slug already exists.
 * @param {boolean} [increment=true] - Whether to increment a counter if a slug already exists (defaults to true). Needs [model] to be provided.
 *
 * @returns {Promise<string>} A Promise that resolves with the generated unique slug.
 *
 * @example
 * const slug = await generateUniqueSlug('My Article', ArticleModel);
 * or
 * const slug = await generateUniqueSlug('My Article');
 * // slug could be "my-article" or "my-article-1" if a document with the same slug already exists
 */
const generateUniqueSlug = async (name, model, increment = true) => {
	let baseSlug = slugify(name, { lower: true, strict: true });
	let slug = baseSlug;

	if (model != null && increment) {
		let counter = 1;
		while (await model.findOne({ slug })) {
			slug = `${baseSlug}-${counter++}`;
		}
	}

	return slug;
};


const parseObjectId = (id) => {
	// For DynamoDB, we'll just return the ID as is since we're using UUIDs
	return id;
}
module.exports = {
	sendResponse,
	parseObjectId,
	sendResponseMsg,
	generateUniqueSlug,
};
