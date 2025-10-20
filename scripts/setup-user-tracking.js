const { client, TABLES, TABLE_SCHEMAS } = require('@config/dynamodb');
const { CreateTableCommand, DescribeTableCommand } = require('@aws-sdk/client-dynamodb');

async function createTable(tableName, schema) {
	try {
		// Check if table already exists
		try {
			await client.send(new DescribeTableCommand({ TableName: tableName }));
			console.log(`✅ Table ${tableName} already exists`);
			return;
		} catch (error) {
			if (error.name !== 'ResourceNotFoundException') {
				throw error;
			}
		}

		// Create table
		console.log(`Creating table ${tableName}...`);
		await client.send(new CreateTableCommand(schema));
		
		// Wait for table to be active
		console.log(`Waiting for table ${tableName} to be active...`);
		await waitForTableActive(tableName);
		
		console.log(`✅ Table ${tableName} created successfully`);
	} catch (error) {
		console.error(`❌ Error creating table ${tableName}:`, error.message);
		throw error;
	}
}

async function waitForTableActive(tableName, maxAttempts = 30) {
	for (let i = 0; i < maxAttempts; i++) {
		try {
			const response = await client.send(new DescribeTableCommand({ TableName: tableName }));
			if (response.Table.TableStatus === 'ACTIVE') {
				return;
			}
		} catch (error) {
			// Table might not exist yet
		}
		
		await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
	}
	
	throw new Error(`Table ${tableName} did not become active within expected time`);
}

async function setupUserTrackingTables() {
	console.log('🚀 Setting up user tracking tables...\n');

	try {
		// Create user behavior table
		await createTable(TABLES.USER_BEHAVIOR, TABLE_SCHEMAS[TABLES.USER_BEHAVIOR]);
		
		// Create user recommendations table
		await createTable(TABLES.USER_RECOMMENDATIONS, TABLE_SCHEMAS[TABLES.USER_RECOMMENDATIONS]);
		
		console.log('\n🎉 All user tracking tables created successfully!');
		console.log('\nTables created:');
		console.log(`- ${TABLES.USER_BEHAVIOR} (user behavior tracking)`);
		console.log(`- ${TABLES.USER_RECOMMENDATIONS} (user recommendations)`);
		
		console.log('\n📊 Next steps:');
		console.log('1. Start tracking user behavior using the /api/user-behavior/track endpoint');
		console.log('2. Get recommendations using the /api/recommendations/:userId endpoint');
		console.log('3. Monitor analytics using the /api/recommendations/analytics endpoint');
		
	} catch (error) {
		console.error('❌ Setup failed:', error.message);
		process.exit(1);
	}
}

// Run setup if this file is executed directly
if (require.main === module) {
	setupUserTrackingTables();
}

module.exports = { setupUserTrackingTables };


