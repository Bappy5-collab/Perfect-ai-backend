require('module-alias/register');
require('dotenv').config();
const keys = require('@config/keys');
const { verifyEnvVariables, startServer } = require('@utils/server');
const { resolve } = require('@utils/fs');
const { syncDBSchemas } = require('@services/sync/schema');
const { syncDefaultUsers } = require('@services/sync/data');
(async () => {
	verifyEnvVariables([
		'ADMIN_SERVER_PORT',
		'AWS_REGION',
		'AWS_ACCESS_KEY_ID',
		'AWS_SECRET_ACCESS_KEY',
		'ACCESS_TOKEN_SECRET',
		'ACCESS_TOKEN_ALGO',
		'ACCESS_TOKEN_LIFE',
		'REFRESH_TOKEN_SECRET',
		'REFRESH_TOKEN_LIFE',
		'REFRESH_TOKEN_ALGO',
		'S3_REGION',
		'S3_ENDPOINT',
		'S3_ENDPOINT_CDN',
		'S3_ACCESS_KEY',
		'S3_SECRET_KEY',
		'S3_BUCKET_NAME',
	]);
	const { ADMIN_SERVER_PORT } = process.env;
	const PORT = parseInt(process.env.PORT, 10) || parseInt(process.env.ADMIN_SERVER_PORT, 10);

	// Schema sync is disabled - schemas are managed locally
	// await syncDBSchemas({
	// 	url: `${CONFIG_API_HOST}schemas/admin-seller`,
	// 	savePath: keys.modelsSavePath,
	// 	cacheFilePath: resolve(__dirname, 'config'),
	// });
	await startServer({
		PORT,
		appRootPath: __dirname,
		routesPath: resolve(__dirname, 'routes'),
	});
	await syncDefaultUsers();
})();

