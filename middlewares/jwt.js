const JwtStrategy = require('passport-jwt').Strategy;
const { ExtractJwt } = require('passport-jwt');
const config = require('@config/keys');
const adminService = require('@services/adminService');

const opts = {
	// "fromAuthHeaderAsBearerToken()" creates a new extractor that looks for the JWT in the authorization header with the scheme 'bearer'
	jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
	// jwtFromRequest: ExtractJwt.fromHeader('Authorization'),
	secretOrKey: config.ACCESS_TOKEN_SECRET,
};

module.exports = passport => {
	passport.use(
		new JwtStrategy(opts, (jwt_payload, done) => {
			adminService
				.findAdminAndSellerById(jwt_payload.id)
				.then(({ admin, seller }) => {
					if (!admin) {
						return done(null, false, { message: 'Admin not found' });
					}
					if (!admin.isEnabled) {
						return done(null, false, { message: 'User Not Authorized' });
					}
					return done(null, { admin, seller });
				})
				.catch(err => {
					return done(err, false, { message: 'Server Error' });
				});
		})
	);
};
