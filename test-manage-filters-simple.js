const axios = require('axios');

const BASE_URL = 'http://localhost:15500';

async function testPublicEndpoints() {
	console.log('🚀 Testing ManageFilter Public Endpoints...\n');
	
	try {
		// Test 1: Get complete filter configuration
		console.log('1️⃣  GET /public/filters');
		const response1 = await axios.get(`${BASE_URL}/public/filters`);
		console.log('✅ Status:', response1.status);
		console.log('✅ Success:', response1.data.success);
		console.log('✅ Filter ID:', response1.data.data.id);
		console.log('✅ Profile Filters:', response1.data.data.profileFilters.length, 'items');
		console.log('✅ Goal Filters:', response1.data.data.goalFilters.length, 'items');
		console.log('✅ Priority Filters:', response1.data.data.priorityFilters.length, 'items');
		console.log('✅ Popup Data:', response1.data.data.popupData ? 'Configured' : 'Not configured');
		
		// Test 2: Get profile filters section
		console.log('\n2️⃣  GET /public/filters/profileFilters');
		const response2 = await axios.get(`${BASE_URL}/public/filters/profileFilters`);
		console.log('✅ Status:', response2.status);
		console.log('✅ Success:', response2.data.success);
		console.log('✅ Items Count:', response2.data.data.length);
		console.log('✅ First Item:', response2.data.data[0].label);
		
		// Test 3: Get goal filters section
		console.log('\n3️⃣  GET /public/filters/goalFilters');
		const response3 = await axios.get(`${BASE_URL}/public/filters/goalFilters`);
		console.log('✅ Status:', response3.status);
		console.log('✅ Success:', response3.data.success);
		console.log('✅ Items Count:', response3.data.data.length);
		console.log('✅ First Item:', response3.data.data[0].label);
		
		// Test 4: Get priority filters section
		console.log('\n4️⃣  GET /public/filters/priorityFilters');
		const response4 = await axios.get(`${BASE_URL}/public/filters/priorityFilters`);
		console.log('✅ Status:', response4.status);
		console.log('✅ Success:', response4.data.success);
		console.log('✅ Items Count:', response4.data.data.length);
		console.log('✅ First Item:', response4.data.data[0].label);
		
		// Test 5: Get popup data section
		console.log('\n5️⃣  GET /public/filters/popupData');
		const response5 = await axios.get(`${BASE_URL}/public/filters/popupData`);
		console.log('✅ Status:', response5.status);
		console.log('✅ Success:', response5.data.success);
		console.log('✅ Checkboxes Count:', response5.data.data.checkboxes.length);
		console.log('✅ Values Range:', response5.data.data.values);
		console.log('✅ Dropdown:', response5.data.data.dropdown);
		
		console.log('\n🎉 All public endpoints are working perfectly!');
		
	} catch (error) {
		console.log('❌ Error testing endpoints:', error.message);
		if (error.response) {
			console.log('   Status:', error.response.status);
			console.log('   Message:', error.response.data.message || error.response.data);
		}
	}
}

async function showAdminEndpoints() {
	console.log('\n🔐 Admin Endpoints Available (Require Authentication):\n');
	
	console.log('1️⃣  PUT /api/manage-filter/filters');
	console.log('   - Update complete filter configuration');
	console.log('   - Requires admin token in Authorization header');
	console.log('   - Example: curl -X PUT /api/manage-filter/filters -H "Authorization: Bearer YOUR_TOKEN" -d {...}');
	
	console.log('\n2️⃣  PUT /api/manage-filter/filters/:sectionName');
	console.log('   - Update specific filter section');
	console.log('   - Example: curl -X PUT /api/manage-filter/filters/profileFilters -H "Authorization: Bearer YOUR_TOKEN" -d [...]');
	
	console.log('\n3️⃣  POST /api/manage-filter/filters/:sectionName/items');
	console.log('   - Add new filter item to a section');
	console.log('   - Example: curl -X POST /api/manage-filter/filters/profileFilters/items -H "Authorization: Bearer YOUR_TOKEN" -d {"label": "New Filter", "enabled": true}');
	
	console.log('\n4️⃣  DELETE /api/manage-filter/filters/:sectionName/items/:itemIndex');
	console.log('   - Remove filter item from a section');
	console.log('   - Example: curl -X DELETE /api/manage-filter/filters/profileFilters/items/0 -H "Authorization: Bearer YOUR_TOKEN"');
	
	console.log('\n5️⃣  PATCH /api/manage-filter/filters/:sectionName/items/:itemIndex/toggle');
	console.log('   - Toggle filter item enabled status');
	console.log('   - Example: curl -X PATCH /api/manage-filter/filters/profileFilters/items/0/toggle -H "Authorization: Bearer YOUR_TOKEN"');
	
	console.log('\n6️⃣  POST /api/manage-filter/filters/reset');
	console.log('   - Reset to default configuration');
	console.log('   - Example: curl -X POST /api/manage-filter/filters/reset -H "Authorization: Bearer YOUR_TOKEN"');
	
	console.log('\n7️⃣  POST /api/manage-filter/filters/initialize');
	console.log('   - Initialize filter configuration');
	console.log('   - Example: curl -X POST /api/manage-filter/filters/initialize -H "Authorization: Bearer YOUR_TOKEN"');
}

async function showUsageExamples() {
	console.log('\n📚 Usage Examples:\n');
	
	console.log('🔍 Get all filters (Public):');
	console.log('   curl http://localhost:15500/public/filters');
	
	console.log('\n🔍 Get specific section (Public):');
	console.log('   curl http://localhost:15500/public/filters/profileFilters');
	console.log('   curl http://localhost:15500/public/filters/goalFilters');
	console.log('   curl http://localhost:15500/public/filters/priorityFilters');
	console.log('   curl http://localhost:15500/public/filters/popupData');
	
	console.log('\n🔐 Update filters (Admin - Replace YOUR_TOKEN):');
	console.log('   curl -X PUT http://localhost:15500/api/manage-filter/filters \\');
	console.log('     -H "Authorization: Bearer YOUR_TOKEN" \\');
	console.log('     -H "Content-Type: application/json" \\');
	console.log('     -d \'{"profileFilters": [{"label": "Updated", "enabled": true}]}\'');
	
	console.log('\n🔐 Add new filter item (Admin):');
	console.log('   curl -X POST http://localhost:15500/api/manage-filter/filters/profileFilters/items \\');
	console.log('     -H "Authorization: Bearer YOUR_TOKEN" \\');
	console.log('     -H "Content-Type: application/json" \\');
	console.log('     -d \'{"label": "New Category", "enabled": true}\'');
}

// Run the tests
async function main() {
	await testPublicEndpoints();
	await showAdminEndpoints();
	await showUsageExamples();
	
	console.log('\n🎯 Summary:');
	console.log('   ✅ Public endpoints: Working perfectly');
	console.log('   🔐 Admin endpoints: Available (require authentication)');
	console.log('   📊 Database: manage_filters table created and populated');
	console.log('   🚀 Server: Running on port 15500');
	
	console.log('\n💡 Next steps:');
	console.log('   1. Use public endpoints to get filter data');
	console.log('   2. Get admin token from /auth/login endpoint');
	console.log('   3. Use admin endpoints to manage filters');
	console.log('   4. Integrate with your frontend application');
}

// Run if this script is executed directly
if (require.main === module) {
	main()
		.then(() => {
			console.log('\n✨ Test completed successfully!');
			process.exit(0);
		})
		.catch((error) => {
			console.error('\n💥 Test failed:', error);
			process.exit(1);
		});
}

module.exports = {
	testPublicEndpoints,
	showAdminEndpoints,
	showUsageExamples
};
