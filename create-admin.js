require('module-alias/register');
require('dotenv').config();

const { adminsService } = require('@services');

async function createAdmin() {
    try {
        console.log('Creating admin...');
        
        const adminData = {
            email: 'admin@test.com',
            password: 'Admin123!',
            name: 'Test Admin',
            role: 'admin'
        };
        
        const admin = await adminsService.createOne(adminData);
        console.log('✅ Admin created successfully!');
        console.log('Admin ID:', admin.id);
        console.log('Email:', admin.email);
        
    } catch (error) {
        console.error('❌ Error creating admin:', error.message);
    }
}

createAdmin(); 