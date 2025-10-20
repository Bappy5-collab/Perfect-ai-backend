const bcrypt = require('bcrypt');
const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, getItemByEmail, updateItem, deleteItem } = require('@utils/dynamodb');

// User model for DynamoDB
class User {
	constructor(data = {}) {
		this.id = data.id;
		this.email = data.email;
		this.role = data.role || 'user';
		this.credits = data.credits || 0;
		this.createdAt = data.createdAt;
		this.updatedAt = data.updatedAt;
		this.isVerified = data.isVerified !== undefined ? data.isVerified : false;
		this.isEnabled = data.isEnabled !== undefined ? data.isEnabled : true;
		this.socialId = data.socialId;
		this.socialProvider = data.socialProvider;
		this.resetPasswordToken = data.resetPasswordToken;
		this.resetPasswordExpires = data.resetPasswordExpires;
		this.password = data.password;
		this.name = data.name;
	}

	// Create a new user
	static async create(userData) {
		// Hash password if provided
		if (userData.password) {
			const salt = await bcrypt.genSalt(10);
			userData.password = await bcrypt.hash(userData.password, salt);
		}

		const user = await createItem(TABLES.USERS, userData);
		return new User(user);
	}

	// Find user by ID
	static async findById(id) {
		const user = await getItemById(TABLES.USERS, id);
		return user ? new User(user) : null;
	}

	// Find user by email
	static async findOne(conditions) {
		if (conditions.email) {
			const user = await getItemByEmail(TABLES.USERS, conditions.email);
			return user ? new User(user) : null;
		}
		return null;
	}

	// Update user
	async save() {
		if (this.id) {
			// Update existing user
			const updates = {};
			if (this.email !== undefined) updates.email = this.email;
			if (this.role !== undefined) updates.role = this.role;
			if (this.credits !== undefined) updates.credits = this.credits;
			if (this.isVerified !== undefined) updates.isVerified = this.isVerified;
			if (this.isEnabled !== undefined) updates.isEnabled = this.isEnabled;
			if (this.socialId !== undefined) updates.socialId = this.socialId;
			if (this.socialProvider !== undefined) updates.socialProvider = this.socialProvider;
			if (this.resetPasswordToken !== undefined) updates.resetPasswordToken = this.resetPasswordToken;
			if (this.resetPasswordExpires !== undefined) updates.resetPasswordExpires = this.resetPasswordExpires;
			if (this.password !== undefined) updates.password = this.password;
			if (this.name !== undefined) updates.name = this.name;

			const updatedUser = await updateItem(TABLES.USERS, this.id, updates);
			Object.assign(this, updatedUser);
			return this;
		} else {
			// Create new user
			const userData = {
				email: this.email,
				role: this.role,
				credits: this.credits,
				isVerified: this.isVerified,
				isEnabled: this.isEnabled,
				socialId: this.socialId,
				socialProvider: this.socialProvider,
				resetPasswordToken: this.resetPasswordToken,
				resetPasswordExpires: this.resetPasswordExpires,
				password: this.password,
				name: this.name,
			};
			const user = await User.create(userData);
			Object.assign(this, user);
			return this;
		}
	}

	// Delete user
	async remove() {
		if (this.id) {
			await deleteItem(TABLES.USERS, this.id);
			return true;
		}
		return false;
	}

	// Compare password
	async comparePassword(candidatePassword) {
		return bcrypt.compare(candidatePassword, this.password);
	}
}

module.exports = User;
