const axios = require('axios');

const BASE_URL = 'http://localhost:3000';
const ADMIN_TOKEN = 'your-admin-token-here'; // Replace with actual admin token

// Test configuration
const testConfig = {
	profileFilters: [
		{ label: 'Social', enabled: true },
		{ label: 'Email', enabled: true },
		{ label: 'Content', enabled: true },
		{ label: 'Lead', enabled: true },
		{ label: 'Brand', enabled: true },
		{ label: 'New Option', enabled: false }
	],
	goalFilters: [
		{ label: 'Automat', enabled: true },
		{ label: 'Generate', enabled: true },
		{ label: 'Generate Co', enabled: true },
		{ label: 'Write Ar', enabled: true }
	],
	priorityFilters: [
		{ label: 'Saving T', enabled: true },
		{ label: 'Be Product', enabled: true }
	],
	popupData: {
		checkboxes: [false, false, false, false, false, false, false, false],
		values: [0, 500],
		selectedCircle: null,
		dropdown: 'lorem ipsum lorem ipsum'
	}
};

async function testPublicEndpoints() {
	console.log('\n🔍 Testing Public Endpoints...');
	
	try {
		// Test 1: Get complete filter configuration
		console.log('1. Testing GET /public/filters...');
		const response1 = await axios.get(`${BASE_URL}/public/filters`);
		console.log('✅ Success:', response1.data.success);
		console.log('   Data keys:', Object.keys(response1.data.data));
		
		// Test 2: Get specific section
		console.log('\n2. Testing GET /public/filters/profileFilters...');
		const response2 = await axios.get(`${BASE_URL}/public/filters/profileFilters`);
		console.log('✅ Success:', response2.data.success);
		console.log('   Profile filters count:', response2.data.data.length);
		
	} catch (error) {
		console.log('❌ Error testing public endpoints:', error.message);
	}
}

async function testAdminEndpoints() {
	console.log('\n🔐 Testing Admin Endpoints...');
	
	try {
		// Test 1: Update complete configuration
		console.log('1. Testing PUT /api/manage-filter/filters...');
		const response1 = await axios.put(`${BASE_URL}/api/manage-filter/filters`, testConfig, {
			headers: {
				'Authorization': `Bearer ${ADMIN_TOKEN}`,
				'Content-Type': 'application/json'
			}
		});
		console.log('✅ Success:', response1.data.message);
		
		// Test 2: Add new filter item
		console.log('\n2. Testing POST /api/manage-filter/filters/profileFilters/items...');
		const newItem = { label: 'Test Filter', enabled: true };
		const response2 = await axios.post(`${BASE_URL}/api/manage-filter/filters/profileFilters/items`, newItem, {
			headers: {
				'Authorization': `Bearer ${ADMIN_TOKEN}`,
				'Content-Type': 'application/json'
			}
		});
		console.log('✅ Success:', response2.data.message);
		
		// Test 3: Toggle filter item
		console.log('\n3. Testing PATCH /api/manage-filter/filters/profileFilters/items/0/toggle...');
		const response3 = await axios.patch(`${BASE_URL}/api/manage-filter/filters/profileFilters/items/0/toggle`, {}, {
			headers: {
				'Authorization': `Bearer ${ADMIN_TOKEN}`,
				'Content-Type': 'application/json'
			}
		});
		console.log('✅ Success:', response3.data.message);
		
		// Test 4: Update specific section
		console.log('\n4. Testing PUT /api/manage-filter/filters/goalFilters...');
		const updatedGoals = [
			{ label: 'Updated Goal 1', enabled: true },
			{ label: 'Updated Goal 2', enabled: false }
		];
		const response4 = await axios.put(`${BASE_URL}/api/manage-filter/filters/goalFilters`, updatedGoals, {
			headers: {
				'Authorization': `Bearer ${ADMIN_TOKEN}`,
				'Content-Type': 'application/json'
			}
		});
		console.log('✅ Success:', response4.data.message);
		
	} catch (error) {
		console.log('❌ Error testing admin endpoints:', error.message);
		if (error.response) {
			console.log('   Status:', error.response.status);
			console.log('   Message:', error.response.data.message || error.response.data);
		}
	}
}

async function testResetAndInitialize() {
	console.log('\n🔄 Testing Reset and Initialize...');
	
	try {
		// Test 1: Reset to default
		console.log('1. Testing POST /api/manage-filter/filters/reset...');
		const response1 = await axios.post(`${BASE_URL}/api/manage-filter/filters/reset`, {}, {
			headers: {
				'Authorization': `Bearer ${ADMIN_TOKEN}`,
				'Content-Type': 'application/json'
			}
		});
		console.log('✅ Success:', response1.data.message);
		
		// Test 2: Initialize
		console.log('\n2. Testing POST /api/manage-filter/filters/initialize...');
		const response2 = await axios.post(`${BASE_URL}/api/manage-filter/filters/initialize`, {}, {
			headers: {
				'Authorization': `Bearer ${ADMIN_TOKEN}`,
				'Content-Type': 'application/json'
			}
		});
		console.log('✅ Success:', response2.data.message);
		
	} catch (error) {
		console.log('❌ Error testing reset/initialize:', error.message);
		if (error.response) {
			console.log('   Status:', error.response.status);
			console.log('   Message:', error.response.data.message || error.response.data);
		}
	}
}

async function runAllTests() {
	console.log('🚀 Starting ManageFilter API Tests...');
	console.log('=====================================');
	
	await testPublicEndpoints();
	await testAdminEndpoints();
	await testResetAndInitialize();
	
	console.log('\n🎉 All tests completed!');
	console.log('\n📝 Note: Make sure to:');
	console.log('   1. Start your server (node server.js)');
	console.log('   2. Run the setup script (node scripts/setup-manage-filters.js)');
	console.log('   3. Replace ADMIN_TOKEN with a valid admin token');
}

// Run tests if this script is executed directly
if (require.main === module) {
	runAllTests()
		.catch((error) => {
			console.error('\n💥 Test execution failed:', error);
			process.exit(1);
		});
}

module.exports = {
	testPublicEndpoints,
	testAdminEndpoints,
	testResetAndInitialize,
	runAllTests
};
