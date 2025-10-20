const { createDIR, readFileSync, joinPath, fileExist, checkDIR, writeFile } = require('@utils/fs');
const { get, post } = require('@utils/api');
const { loadChalk } = require('@utils/server');
const { adminsService, sellerService } = require('@services');
const defaultAdmins = require('@config/default-admins');

// Local default admin data - can be customized as needed
const getDefaultAdmins = async () => {
	// Return local default admin data from configuration file
	return defaultAdmins;
};

const syncDefaultUsers = async () => {
	const chalk = await loadChalk();
	const warning = chalk.hex('#FFA500');
	const error = chalk.bold.red;
	const success = chalk.bold.green;

	try {
		const defaultAdmins = await getDefaultAdmins();

		if (defaultAdmins.length === 0) {
			console.log(warning('Default Admins not found'));
		} else {
			let updated = 0;
			for (const admin of defaultAdmins) {
				const { email, password, name, role } = admin;

				const adminExists = await adminsService.findOneByEmail(email);

				if (!adminExists) {
					await adminsService.createOne({ email, password, name, role });
					updated++;
				}

				const adminSellerExists = await sellerService.findOneByEmail(email);
				if (!adminSellerExists) {
					await sellerService.createOne({ email, name, status: 'approved', isVerified: true });
					updated++; // Count seller creation as an update
				}
			}

			console.log(success(`${updated} Default Admins synced`));
		}
	} catch (error) {
		console.error(error);
	}
};

module.exports = {
	syncDefaultUsers,
};
