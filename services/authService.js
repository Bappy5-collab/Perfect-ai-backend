const jwt = require('jsonwebtoken');
const AdminModel = require('@models/admins');
const { generateToken, validateUser } = require('@utils/auth');
const { HttpError } = require('@utils/errors');

const authenticateByEmail = async (email, password) => {
	const admin = await AdminModel.findOne({ email });
	await validateUser(admin, { password })
	return await generateToken(admin)
};

module.exports = {
	authenticateByEmail,
};
