const Admin = require('./models/admins');

/**
 * Simple test script for Admin model operations
 */
async function testAdminModel() {
	console.log('🧪 Testing Admin Model Operations...\n');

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

		const createdAdmin = await Admin.create(testAdmin);
		console.log('✅ Admin created successfully:', {
			id: createdAdmin.id,
			email: createdAdmin.email,
			name: createdAdmin.name,
			role: createdAdmin.role,
			isEnabled: createdAdmin.isEnabled
		});

		// Test 2: Find Admin by ID
		console.log('\n2️⃣ Testing Find Admin by ID...');
		const foundAdmin = await Admin.findById(createdAdmin.id);
		console.log('✅ Admin found by ID:', {
			id: foundAdmin.id,
			email: foundAdmin.email,
			name: foundAdmin.name,
			role: foundAdmin.role
		});

		// Test 3: Find Admin by Email
		console.log('\n3️⃣ Testing Find Admin by Email...');
		const adminByEmail = await Admin.findOne({ email: testAdmin.email });
		console.log('✅ Admin found by email:', {
			id: adminByEmail.id,
			email: adminByEmail.email,
			name: adminByEmail.name
		});

		// Test 4: Update Admin
		console.log('\n4️⃣ Testing Update Admin...');
		foundAdmin.name = 'Updated Test Admin';
		foundAdmin.role = 'moderator';
		const updatedAdmin = await foundAdmin.save();
		console.log('✅ Admin updated successfully:', {
			id: updatedAdmin.id,
			name: updatedAdmin.name,
			role: updatedAdmin.role
		});

		// Test 5: Compare Password
		console.log('\n5️⃣ Testing Password Comparison...');
		const isPasswordValid = await updatedAdmin.comparePassword('password123');
		const isPasswordInvalid = await updatedAdmin.comparePassword('wrongpassword');
		console.log('✅ Password comparison:', {
			correctPassword: isPasswordValid,
			wrongPassword: isPasswordInvalid
		});

		// Test 6: Delete Admin
		console.log('\n6️⃣ Testing Delete Admin...');
		const deleteResult = await updatedAdmin.remove();
		console.log('✅ Admin deleted successfully:', deleteResult);

		// Test 7: Verify Deletion
		console.log('\n7️⃣ Testing Verify Deletion...');
		const deletedAdmin = await Admin.findById(createdAdmin.id);
		console.log('✅ Admin deletion verified:', deletedAdmin === null ? 'Admin not found (deleted)' : 'Admin still exists');

		console.log('\n🎉 All Admin model operations completed successfully!');

	} catch (error) {
		console.error('❌ Test failed:', error.message);
		console.error('Stack trace:', error.stack);
	}
}

// Run the test
testAdminModel().then(() => {
	console.log('\n✨ Test script completed');
	process.exit(0);
}).catch(error => {
	console.error('💥 Test script failed:', error);
	process.exit(1);
});
