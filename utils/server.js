const cors = require('cors');
const morgan = require('morgan');
const multer = require('multer');
const express = require('express');
const passport = require('passport');
const bodyParser = require('body-parser');
const { RequestLogger } = require('./api');
const { HttpError } = require('@utils/errors');
const { readFilesFromDir, joinPath } = require('./fs');
const { sendResponseMsg, sendResponse } = require('./common');
const middlewares = require('@middlewares');
const killPort = require('kill-port');
const { initializeTables } = require('./initTables');
const loadChalk = async () => {
	process.env.FORCE_COLOR = '1' || process.env.FORCE_COLOR || '1';
	const { default: chalk } = await import('chalk');
	return chalk;
};

const routeNotFoundHandler = (req, res) => {
	return sendResponseMsg(res, 'Route not found', false, 404);
};

const errorBoundary = (err, req, res, next) => {
	// console.error('💥 Error:', err);
	// req.debug =true
	// Logging logic
	if (req.debug) {
		console.log(err.stack);
	} else {
		console.log('err', err.message);
	}

	// console.log('err.statusCode', err.statusCode)
	const statusCode = err.statusCode || 500;

	// Handle DynamoDB validation errors
	if (err.name === 'ValidationException') {
		return sendResponse(res, 400, {
			message: 'Validation error occurred.',
			success: false,
			...(req.debug && statusCode >= 500 ? { stack: err.stack } : {}),
		});
	}

	// Handle DynamoDB conditional check errors
	else if (err.name === 'ConditionalCheckFailedException') {
		return sendResponse(res, 400, {
			message: 'Condition check failed.',
			success: false,
			...(req.debug && statusCode >= 500 ? { stack: err.stack } : {}),
		});
	}

	// Handle general DynamoDB errors
	else if (err.name === 'ResourceNotFoundException' || err.name === 'ProvisionedThroughputExceededException') {
		return sendResponse(res, 500, {
			message: `Database error occurred. Message: ${err.message}`,
			success: false,
			...(req.debug && statusCode >= 500 ? { stack: err.stack } : {}),
		});
	}
	// Handle Multer errors
	else if (err instanceof multer.MulterError) {
		return sendResponse(res, 400, {
			message: `Multer error: ${err.message}`,
			success: false,
			...(req.debug && statusCode >= 500 ? { stack: err.stack } : {}),
		})
  }

	// Handle bad JSON/SyntaxError
	else if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
		// Handle syntax errors (e.g., bad JSON)
		return sendResponse(res, 400, {
			message: 'Bad request. Invalid JSON.',
			success: false,
			...(req.debug && statusCode >= 500 ? { stack: err.stack } : {}),
		});
	}

	// Handle custom HttpError
	else if (err instanceof HttpError) {
		// Handle Custom HttpError
		return sendResponse(res, statusCode, {
			message: err.message,
			success: false,
			...(req.debug && statusCode >= 500 ? { stack: err.stack } : {}),
		});
	} else if (err) {
		// console.log('>>> hello');
		// Handle all other errors
		return sendResponse(res, statusCode, {
			message: `Error on ${req.method} ${req.url}: ${err.message}`,
			success: false,
			...(req.debug ? { stack: err.stack } : {}),
		});
	}

	next();
};

/**
 * Verifies that given environment variables are set and have valid values.
 *
 * @param {string[]} envVars - An array of environment variable names that must be set.
 * @returns {boolean} true if all variables are set and have valid values, or throws an error if any are missing or empty.
 */
const verifyEnvVariables = envVars => {
	const missingVars = [];
	const emptyVars = [];

	envVars.forEach(envVar => {
		const value = process.env[envVar];
		if (value === undefined) {
			missingVars.push(envVar);
		} else if (value.trim() === '') {
			emptyVars.push(envVar);
		}
	});

	if (missingVars.length > 0 || emptyVars.length > 0) {
		const errorMessage = [
			missingVars.length > 0 && `Missing environment variables: ${missingVars.join(', ')}`,
			emptyVars.length > 0 && `Empty environment variables: ${emptyVars.join(', ')}`,
		]
			.filter(Boolean)
			.join('. ');
		throw new Error(errorMessage);
	}

	return true; // All variables are set and have valid values
};

/**
 * Gracefully shuts down the server.
 * @param {Object} server - The server instance.
 */
const shutdownServer = server => {
	console.log('🛑 Attempting to shut down server...');

	// Add timeout fallback in case .close() hangs
	const forceExitTimeout = setTimeout(() => {
		console.warn('⚠️ Forced shutdown after timeout.');
		process.exit(1); // Force exit
	}, 5000); // 5 seconds

	server.close(err => {
		clearTimeout(forceExitTimeout); // Prevent force-exit if it closes properly

		if (err) {
			console.error('❌ Error shutting down server:', err);
			process.exit(1);
		}

		console.log('🔒 Server shut down gracefully.');
		process.exit(0); // Normal exit
	});
};

/**
 * Initializes DynamoDB tables and establishes connection.
 *
 * @async
 * @returns {Promise<void>} Resolves when the tables are initialized.
 *
 * @throws {Error} If AWS credentials are not properly configured.
 *
 * @example
 * await initializeDatabase();
 */
async function initializeDatabase() {
	try {
		console.log('🔮 Initializing DynamoDB...');
		await initializeTables();
		console.log('👌 DynamoDB initialized successfully!');
	} catch (error) {
		console.error('❌ Failed to initialize DynamoDB:', error.message);
		throw error;
	}
}

/**
 * Registers all DynamoDB models from the specified directory.
 *
 * @async
 * @param {string} modelsPath - The path to the directory containing model files.
 *
 * Scans the directory for JavaScript files and requires each file to register its model.
 *
 * @returns {Promise<void>} Resolves after all models have been registered.
 *
 * @example
 * await registerModels('./models');
 *  Logs: "All models registered"
 */
const registerModels = async modelsPath => {
	readFilesFromDir(modelsPath).forEach(file => {
		// Only consider JavaScript files
		if (file.endsWith('.js')) {
			const modelPath = joinPath(modelsPath, file);
			require(modelPath); // Require the model file to register the model
		}
	});
	console.log(global.chalk.success('✅ All models registered '));
};

/**
 * Starts an Express.js server and sets up the necessary middlewares and routes.
 *
 * @param {Object} options - An object containing the following properties:
 *   - {number} PORT - The port number to listen on.
 *   - {string} appRootPath - The path to the root directory of the application.
 *   - {string} routesPath - The path to the file containing the route definitions.
 *
 * @returns {Promise<void>} Resolves when the server is successfully started.
 *
 * @throws {Error} If `PORT`, `appRootPath`, or `routesPath` is not provided.
 */
const startServer = async ({ PORT, appRootPath, routesPath }) => {
	try {
		if (!PORT || !appRootPath || !routesPath) {
			throw new Error('PORT, appRootPath and routesPath are required.');
		}
		global.appRoot = appRootPath;
		global.HttpError = HttpError;

		const chalk = await loadChalk();
		global.chalk = chalk;
		global.chalk.warn = chalk.yellow.bold;
		global.chalk.error = chalk.red.bold;
		global.chalk.success = chalk.green.bold;
		global.chalk.magenta = chalk.hex('#E57373').bold;
		global.chalk.cyan = chalk.cyan;

		console.log(global.chalk.success('✅ Chalk has been initialized successfully!'));

		//#region === 0 - CONFIGURE SERVER
		const app = express();
		//#endregion

		//#region === 1 - CONFIGURE LOGGING
		morgan.token('date', (req, res) => {
			let date = new Date();
			return date.toISOString().replace(/T/, ' ').replace(/\..+/, '');
		});

		morgan.token('statusColored', (req, res) => {
			const status = res.statusCode;
			if (status >= 500) {
				return chalk.red(status);
			} else if (status >= 400) {
				return chalk.yellow(status);
			} else if (status >= 300) {
				return chalk.cyan(status);
			} else if (status >= 200) {
				return chalk.green(status);
			}
			return chalk.white(status);
		});

		morgan.token('methodColored', req => {
			const method = req.method;
			if (method === 'GET') {
				return chalk.green(method);
			} else if (method === 'POST') {
				return chalk.blue(method);
			} else if (method === 'PUT') {
				return chalk.yellow(method);
			} else if (method === 'DELETE') {
				return chalk.red(method);
			}
			return chalk.white(method);
		});

		const morganFormat = ':date | :remote-addr - :remote-user | :methodColored :url | :statusColored | :response-time[1] ms | "referrer :referrer" ":user-agent"';
		//#endregion
		//#region === 2 - MIDDLEWARES
		app.use(morgan(morganFormat));
		app.use(
			cors({
				origin: '*',
				methods: ['GET', 'POST', 'PUT', 'DELETE'],
				allowedHeaders: ['Content-Type', 'Authorization', 'Content-Length', 'Content-Disposition'],
				credentials: true,
			})
		);

		app.use(bodyParser.json());
		app.use(express.json({ limit: '50mb' }));
		app.use(express.urlencoded({ limit: '50mb', extended: true }));

		app.use(passport.initialize());
		middlewares.jwt(passport);

		//#endregion

		//#region  === 3 - CONFIGURE DB
		try {
			await initializeDatabase();
		} catch (error) {
			console.warn(global.chalk.warn('❌ Database initialization failed:', error.message));
		}
		//#endregion

		//#region  === 4 - CONFIGURE ROUTES
		require(routesPath)(app);
		app.use(routeNotFoundHandler);
		//#endregion

		app.use(errorBoundary);
		//#region  === 5  - START SERVER
		const server = app.listen(PORT);

		server.on('listening', () => {
			console.log(
				'%s %s %s %s%s',
				global.chalk.green('🚀 Admin server'),
				global.chalk.gray('is running on port'),
				global.chalk.bold.magenta(`|${PORT}|`),
				global.chalk.white('@ http://localhost:'),
				global.chalk.cyan(PORT)
			);
			RequestLogger();
		});

		process.on('SIGINT', async () => {
			try {
				console.log(global.chalk.yellow('🛑 SIGINT received. Shutting down server...'));
				shutdownServer(server);
				process.exit(0); // Gracefully exit
			} catch (err) {
				console.error(global.chalk.red('❌ Error during shutdown:'), err);
				process.exit(1);
			}
		});
		process.on('uncaughtException', err => {
			console.error(global.chalk.red('🔥 Uncaught Exception:'), err);
			process.exit(1);
		});

		process.on('unhandledRejection', err => {
			console.error('Unhandled Rejection:', err);
			// Optionally: shut down server
		});

		process.on('SIGTERM', () => {
			try {
				console.log(global.chalk.yellow('🛑 SIGTERM received. Shutting down server...'));
				shutdownServer(server);
				process.exit(0); // Gracefully exit
			} catch (err) {
				console.error(global.chalk.red('❌ Error during shutdown:'), err);
				process.exit(1);
			}
		});

		// Listen for errors
		server.on('error', async err => {
			if (err.code === 'EADDRINUSE') {
				console.warn(global.chalk.warn(`❌ Port ${PORT} is already in use.`));
				// process.exit(1);
				try {
					await killPort(PORT);

					console.log(global.chalk.success(`Successfully killed process on port ${PORT}.`) + global.chalk.success(' Restarting server...'));

					startServer({ PORT, appRootPath, routesPath }); // Restart the server
				} catch (killErr) {
					console.error(global.chalk.error(`❌ Failed to kill process on port ${PORT}: ${killErr.message}`));
				}
			} else {
				console.error(global.chalk.error(`❌ Server error: ${err.message}`));
			}
		});
	} catch (error) {
		console.error('Failed to start server:', error);
		process.exit(1); // Exit the process on failure
	}
};

module.exports = {
	loadChalk,
	startServer,
	errorBoundary,
	registerModels,
	shutdownServer,
	verifyEnvVariables,
	routeNotFoundHandler,
	initializeDatabase,
};
