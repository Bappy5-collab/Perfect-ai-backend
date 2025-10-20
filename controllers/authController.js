const { sendResponse, sendResponseMsg } = require('@utils/common');
const { authService } = require('@services');

const login = async (req, res, next) => {
	try {
		const { email, password } = req.body;
		const token = await authService.authenticateByEmail(email, password);
		return sendResponse(res, { token });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	login,
};
