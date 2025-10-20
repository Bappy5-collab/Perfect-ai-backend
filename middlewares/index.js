const routeValidators = require('./route-validators');
const jwt = require('./jwt');
const { authenticate } = require('./authGuard');
const { checkSubdomain } = require('./domain');
const s3Storage = require('./s3Storage');

module.exports = {
	jwt,
	authenticate,
	checkSubdomain,
	s3Storage,
	...routeValidators,
};
