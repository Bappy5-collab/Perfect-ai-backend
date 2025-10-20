const passport = require('passport');
const { sendResponseMsg } = require('@utils/common');

const authenticate = (req, res, next) => {
	return passport.authenticate(['jwt'], { session: false }, function (err, user, info) {
		if (err) return next(err);
		if (!user || !user.admin) {
			return sendResponseMsg(res,  info?.message || 'Unauthorized Access', false, 401)
		}


		req.user = user.admin;
		req.seller = user.seller;
		next();
	})(req, res, next);
};

//#region
module.exports = {
	authenticate,
};
