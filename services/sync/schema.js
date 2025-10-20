const { createDIR, readFileSync, joinPath, fileExist, checkDIR, writeFile } = require('@utils/fs');
const { get, post } = require('@utils/api');
const { loadChalk } = require('@utils/server');

const syncDBSchemas = async ({ url, savePath, method = 'POST', body, cacheFilePath }) => {
	return new Promise(async (resolve, reject) => {
		try {
			const cacheFilename = 'schemaCache.json';
			method = method.toLowerCase();

			if (method != 'get' && method != 'post') {
				method = 'post';
			}

			const chalk = await loadChalk();
			const warning = chalk.hex('#FFA500');
			const error = chalk.bold.red;
			const success = chalk.bold.green;

			if (savePath == null) {
				prettyErrorLog(warning('Save Folder path not defined'));
				prettyErrorLog(error('DB Config not synced'));
				return;
			}

			if (url == null) {
				prettyErrorLog(warning('URL not defined'));
				prettyErrorLog(error('DB Config not synced'));
				return;
			}
			if (cacheFilePath == null) {
				throw new Error('Cache File Path is not defined');
			}

			const fullCachePath = joinPath(cacheFilePath, cacheFilename);
			const cacheFileExists = fileExist(fullCachePath);

			if (!cacheFileExists) {
				console.log(warning('Cache File path does not exist! All schemas will be fetched.'));

				console.log(chalk.gray('Creating cache path'));

				createDIR(cacheFilePath);

				console.log(success('Cache path created'));

				body = {
					...body,
					fresh: true,
				};
			} else {
				// Load the cache file and add it to the request body
				const cache = JSON.parse(readFileSync(fullCachePath));

				// Ensure the cache is formatted correctly
				if (typeof cache !== 'object' || Array.isArray(cache)) {
					throw new Error('Invalid cache format. Expected an object with schema names and hashes.');
				}

				console.log(warning('🖖 Cache File path exists! Only schemas that have changed will be fetched.'));

				body = {
					...body,
					cache,
				};
			}

			console.log(chalk.yellow('⚡ Syncing Database schemas'));

			let response;
			switch (method) {
				case 'get':
					response = await get(url);
					break;
				case 'post':
					response = await post(url, body);
					break;
			}

			const { data, updatedCount, totalSchemas } = response;

			if (data == null) {
				throw new Error('Schema data not found');
			}

			if(updatedCount == 0) {
				console.log(success('✅ All schemas are up to date'));
				resolve();
				return;
			}

			if (!checkDIR(savePath)) {
				createDIR(savePath);
			}

			const updatedCache = {};
			let updateCache = false;
			// console.log('data :>> ', data);
			for (const schemaName in data) {
				const { content, hash } = data[schemaName];
				const filePath = joinPath(savePath, `${schemaName}.js`);

				// Save schema content
				writeFile(filePath, content);

				// Add to updated cache
				updatedCache[schemaName] = hash;
				if (!updateCache) updateCache = true;
			}
			// Save the updated cache to schemaCache.json

			if (updateCache) {
				writeFile(fullCachePath, JSON.stringify(updatedCache, null, 4));
			}

			// const savedSchemasCount = readFilesFromDir(savePath).length;

			console.log(chalk.yellow(updatedCount) + ' out of ' + chalk.blue(totalSchemas) + ' schemas have been saved.');

			resolve();
		} catch (err) {
			console.error(err);
			reject(err);
		}
	});
};

module.exports = { syncDBSchemas };
