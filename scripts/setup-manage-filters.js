const { client, TABLE_SCHEMAS } = require('@config/dynamodb');
const { CreateTableCommand } = require('@aws-sdk/client-dynamodb');
const ManageFilter = require('@models/manageFilter');

async function setupManageFilters() {
	try {
		console.log('Setting up manage_filters table...');
		
		// Create the table
		const createTableCommand = new CreateTableCommand(TABLE_SCHEMAS.manage_filters);
		await client.send(createTableCommand);
		
		console.log('✅ manage_filters table created successfully');
		
		// Wait a bit for the table to be active
		console.log('Waiting for table to be active...');
		await new Promise(resolve => setTimeout(resolve, 5000));
		
		// Initialize with default filter configuration
		console.log('Initializing default filter configuration...');
		const defaultFilter = await ManageFilter.initializeDefault();
		
		console.log('✅ Default filter configuration initialized successfully');
		console.log('Filter ID:', defaultFilter.id);
		console.log('Filter Name:', defaultFilter.name);
		
		// Display the configuration
		console.log('\n📋 Default Configuration:');
		console.log('Profile Filters:', defaultFilter.profileFilters?.length || 0, 'items');
		console.log('Goal Filters:', defaultFilter.goalFilters?.length || 0, 'items');
		console.log('Priority Filters:', defaultFilter.priorityFilters?.length || 0, 'items');
		console.log('Popup Data:', defaultFilter.popupData ? 'Configured' : 'Not configured');
		
	} catch (error) {
		if (error.name === 'ResourceInUseException') {
			console.log('ℹ️  manage_filters table already exists');
			
			// Check if default configuration exists
			try {
				const existingFilter = await ManageFilter.getSingle();
				if (existingFilter) {
					console.log('✅ Filter configuration already exists');
					console.log('Filter ID:', existingFilter.id);
					console.log('Filter Name:', existingFilter.name);
				} else {
					console.log('Initializing default filter configuration...');
					const defaultFilter = await ManageFilter.initializeDefault();
					console.log('✅ Default filter configuration initialized successfully');
				}
			} catch (initError) {
				console.error('❌ Error initializing filter configuration:', initError.message);
			}
		} else {
			console.error('❌ Error setting up manage_filters:', error.message);
		}
	}
}

// Run the setup if this script is executed directly
if (require.main === module) {
	setupManageFilters()
		.then(() => {
			console.log('\n🎉 Setup completed successfully!');
			process.exit(0);
		})
		.catch((error) => {
			console.error('\n💥 Setup failed:', error);
			process.exit(1);
		});
}

module.exports = setupManageFilters;
