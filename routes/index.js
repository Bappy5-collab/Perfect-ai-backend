const { sendResponseMsg } = require('@utils/common');
const auth = require('./auth');
const securedRoutes = require('./secured');
const publicManagement = require('./publicManagement');
const publicManageFilter = require('./publicManageFilter');
const { checkSubdomain } = require('@middlewares');

module.exports = app => {
	app.get('/', (req, res) => {
		return res.send('OK');
	});

	app.use(checkSubdomain);
	app.use('/auth', auth);
	app.use('/api', securedRoutes);
	app.use('/public', publicManagement);
	app.use('/public', publicManageFilter);

	app.use((req, res, next) => {
		return sendResponseMsg(res, 'Route not found', false, 404);
	});
};
