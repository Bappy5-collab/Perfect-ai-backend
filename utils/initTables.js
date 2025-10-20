const { CreateTableCommand, DescribeTableCommand } = require('@aws-sdk/client-dynamodb');
const { client, TABLE_SCHEMAS } = require('@config/dynamodb');

/**
 * Check if a table exists
 * @param {string} tableName - The table name
 * @returns {Promise<boolean>} True if table exists
 */
const tableExists = async (tableName) => {
	try {
		const command = new DescribeTableCommand({
			TableName: tableName,
		});
		await client.send(command);
		return true;
	} catch (error) {
		if (error.name === 'ResourceNotFoundException') {
			return false;
		}
		throw error;
	}
};

/**
 * Create a table if it doesn't exist
 * @param {string} tableName - The table name
 * @returns {Promise<void>}
 */
const createTableIfNotExists = async (tableName) => {
	const exists = await tableExists(tableName);
	
	if (!exists) {
		const schema = TABLE_SCHEMAS[tableName];
		if (!schema) {
			throw new Error(`No schema found for table: ${tableName}`);
		}

		const command = new CreateTableCommand(schema);
		await client.send(command);
		
		console.log(`✅ Created table: ${tableName}`);
	} else {
		console.log(`ℹ️  Table already exists: ${tableName}`);
	}
};

/**
 * Initialize all tables
 * @returns {Promise<void>}
 */
const initializeTables = async () => {
	const tableNames = Object.keys(TABLE_SCHEMAS);
	
	console.log('🚀 Initializing DynamoDB tables...');
	
	for (const tableName of tableNames) {
		try {
			await createTableIfNotExists(tableName);
		} catch (error) {
			console.error(`❌ Failed to create table ${tableName}:`, error.message);
		}
	}
	
	console.log('✅ All tables initialized!');
};

module.exports = {
	tableExists,
	createTableIfNotExists,
	initializeTables,
}; 