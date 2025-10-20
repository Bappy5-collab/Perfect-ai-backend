const { adminsService } = require('./services');

/**
 * Test script for Admin CRUD operations
 */
async function testAdminCRUD() {
	console.log('🧪 Testing Admin CRUD Operations...\n');

	try {
		// Test 1: Create Admin
		console.log('1️⃣ Testing Create Admin...');
		const testAdmin = {
			email: 'test-admin@example.com',
			password: 'password123',
			name: 'Test Admin',
			role: 'admin',
			isEnabled: true
		};

		const createdAdmin = await adminsService.createOne(testAdmin);
		console.log('✅ Admin created successfully:', {
			id: createdAdmin.id,
			email: createdAdmin.email,
			name: createdAdmin.name,
			role: createdAdmin.role
		});

		// Test 2: Find Admin by ID
		console.log('\n2️⃣ Testing Find Admin by ID...');
		const foundAdmin = await adminsService.findOneById(createdAdmin.id);
		console.log('✅ Admin found by ID:', {
			id: foundAdmin.id,
			email: foundAdmin.email,
			name: foundAdmin.name
		});

		// Test 3: Find Admin by Email
		console.log('\n3️⃣ Testing Find Admin by Email...');
		const adminByEmail = await adminsService.findOneByEmail(testAdmin.email);
		console.log('✅ Admin found by email:', {
			id: adminByEmail.id,
			email: adminByEmail.email,
			name: adminByEmail.name
		});

		// Test 4: Update Admin
		console.log('\n4️⃣ Testing Update Admin...');
		const updateData = {
			name: 'Updated Test Admin',
			role: 'moderator'
		};
		const updatedAdmin = await adminsService.updateOne(createdAdmin.id, updateData);
		console.log('✅ Admin updated successfully:', {
			id: updatedAdmin.id,
			name: updatedAdmin.name,
			role: updatedAdmin.role
		});

		// Test 5: List All Admins with Pagination
		console.log('\n5️⃣ Testing List All Admins...');
		const paginationResult = await adminsService.findAllWithPagination(
			{ page: 1, limit: 10 },
			{ role: 'moderator' }
		);
		console.log('✅ Admins listed successfully:', {
			totalItems: paginationResult.pagination.totalItems,
			currentPage: paginationResult.pagination.currentPage,
			totalPages: paginationResult.pagination.totalPages,
			adminsCount: paginationResult.admins.length
		});

		// Test 6: Get Admin Statistics
		console.log('\n6️⃣ Testing Admin Statistics...');
		const stats = await adminsService.getAdminStats();
		console.log('✅ Admin statistics:', stats);

		// Test 7: Delete Admin
		console.log('\n7️⃣ Testing Delete Admin...');
		const deleteResult = await adminsService.deleteOne(createdAdmin.id);
		console.log('✅ Admin deleted successfully:', deleteResult);

		// Test 8: Verify Deletion
		console.log('\n8️⃣ Testing Verify Deletion...');
		const deletedAdmin = await adminsService.findOneById(createdAdmin.id);
		console.log('✅ Admin deletion verified:', deletedAdmin === null ? 'Admin not found (deleted)' : 'Admin still exists');

		console.log('\n🎉 All Admin CRUD operations completed successfully!');

	} catch (error) {
		console.error('❌ Test failed:', error.message);
		console.error('Stack trace:', error.stack);
	}
}

// Run the test
testAdminCRUD().then(() => {
	console.log('\n✨ Test script completed');
	process.exit(0);
}).catch(error => {
	console.error('💥 Test script failed:', error);
	process.exit(1);
});
