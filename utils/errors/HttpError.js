class HttpError extends Error {
	/**
	 * Constructs a new HttpError.
	 * @param {string} message - A descriptive error message.
	 * @param {number} statusCode - The HTTP status code.
	 * @param {any} [errorDetail] - Additional error details (optional).
	 */
	constructor(message, statusCode, errorDetail = null) {
		super(message);
		this.statusCode = statusCode;
		this.errorDetail = errorDetail;
		this.name = this.constructor.name;
		// Error.captureStackTrace(this, this.constructor);
	}
}

module.exports = HttpError;
