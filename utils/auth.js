const config = require('@config/keys');
const bcrypt = require('bcrypt');
const { HttpError } = require('@utils/errors');
const jwt = require('jsonwebtoken');

/**
 * Generates an access token and refresh token based on the user's id and email.
 * @param {Object} user - Contains the user's id and email.
 * @returns {string} The access token.
 */
const generateToken = async user => {
	const { id, email, name, role } = user;
	const payload = {
		id,
		email,
		role,
		name,
		time: Date.now(),
	};

	// const refreshToken = jwt.sign(payload, config.REFRESH_TOKEN_SECRET, {
	// 	algorithm: config.REFRESH_TOKEN_ALGO,
	// 	expiresIn: config.REFRESH_TOKEN_LIFE,
	// });

	// Object.assign(payload, { refreshToken });

	const accessToken = jwt.sign(payload, config.ACCESS_TOKEN_SECRET, {
		algorithm: config.ACCESS_TOKEN_ALGO,
		expiresIn: config.ACCESS_TOKEN_LIFE,
	});

	return accessToken;
};

/**
 * Validates the user's credentials against the database.
 * @param {Object} user - The user document from the database.
 * @param {Object} credentials - The user's credentials: { password }.
 * @throws {HttpError} If the user's credentials are invalid.
 */
const validateUser = async (user, { password }) => {
	if (!user) {
		throw new HttpError('Authentication failed. Account does not exist', 404);
	}
	// if (!user.isVerified) {
	// 	throw new HttpError('Authentication failed. Account is not verified', 403);
	// }
	if (!user.isEnabled) {
		throw new HttpError('Authentication failed. Account is not active', 403);
	}
	if (!bcrypt.compareSync(password || '', user.password)) {
		throw new HttpError('Authentication failed. Invalid credentials', 401);
	}
};

module.exports = {
	generateToken,
	validateUser,
};
