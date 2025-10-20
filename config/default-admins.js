// Default admin users configuration
// These users will be created automatically when the server starts
// You can modify this array to add or remove default admin users

const defaultAdmins = [
	{
		email: 'admin@perfectai.com',
		password: 'admin123', // This should be hashed in production
		name: 'Super Admin',
		role: 'super_admin'
	},
	{
		email: 'manager@perfectai.com',
		password: 'manager123', // This should be hashed in production
		name: 'Manager',
		role: 'manager'
	},
	{
		email: 'safi@perfectai.com',
		password: 'Test@1234', // This should be hashed in production
		name: 'Manager',
		role: 'manager'
	}
];

module.exports = defaultAdmins; 