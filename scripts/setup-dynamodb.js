require('module-alias/register');
require('dotenv').config();
const { initializeTables } = require('@utils/initTables');

async function setupDynamoDB() {
	try {
		console.log('🚀 Setting up DynamoDB tables...');
		await initializeTables();
		console.log('✅ DynamoDB setup completed successfully!');
	} catch (error) {
		console.error('❌ Failed to setup DynamoDB:', error.message);
		process.exit(1);
	}
}

setupDynamoDB(); 