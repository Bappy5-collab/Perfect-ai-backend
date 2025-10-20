const bcrypt = require('bcrypt');
const { TABLES } = require('../config/dynamodb');
const { createItem, getItemById, getItemByEmail, updateItem, deleteItem } = require('../utils/dynamodb');

// Admin model for DynamoDB
class Admin {
	constructor(data = {}) {
		this.id = data.id;
		this.email = data.email;
		this.password = data.password;
		this.name = data.name;
		this.role = data.role;
		this.isEnabled = data.isEnabled !== undefined ? data.isEnabled : true;
		this.createdAt = data.createdAt;
		this.updatedAt = data.updatedAt;
	}

	// Create a new admin
	static async create(adminData) {
		// Hash password if provided
		if (adminData.password) {
			const salt = await bcrypt.genSalt(10);
			adminData.password = await bcrypt.hash(adminData.password, salt);
		}

		const admin = await createItem(TABLES.ADMINS, adminData);
		return new Admin(admin);
	}

	// Find admin by ID
	static async findById(id) {
		const admin = await getItemById(TABLES.ADMINS, id);
		return admin ? new Admin(admin) : null;
	}

	// Find admin by email
	static async findOne(conditions) {
		if (conditions.email) {
			const admin = await getItemByEmail(TABLES.ADMINS, conditions.email);
			return admin ? new Admin(admin) : null;
		}
		return null;
	}

	// Update admin
	async save() {
		if (this.id) {
			// Update existing admin
			const updates = {};
			if (this.email !== undefined) updates.email = this.email;
			if (this.password !== undefined) updates.password = this.password;
			if (this.name !== undefined) updates.name = this.name;
			if (this.role !== undefined) updates.role = this.role;
			if (this.isEnabled !== undefined) updates.isEnabled = this.isEnabled;

			const updatedAdmin = await updateItem(TABLES.ADMINS, this.id, updates);
			Object.assign(this, updatedAdmin);
			return this;
		} else {
			// Create new admin
			const adminData = {
				email: this.email,
				password: this.password,
				name: this.name,
				role: this.role,
				isEnabled: this.isEnabled,
			};
			const admin = await Admin.create(adminData);
			Object.assign(this, admin);
			return this;
		}
	}

	// Delete admin
	async remove() {
		if (this.id) {
			await deleteItem(TABLES.ADMINS, this.id);
			return true;
		}
		return false;
	}

	// Compare password
	async comparePassword(candidatePassword) {
		return bcrypt.compare(candidatePassword, this.password);
	}
}

module.exports = Admin;
