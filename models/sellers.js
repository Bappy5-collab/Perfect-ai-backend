const { TABLES } = require('../config/dynamodb');
const { createItem, getItemById, getItemByEmail, updateItem, deleteItem } = require('../utils/dynamodb');

// Seller model for DynamoDB
class Seller {
	constructor(data = {}) {
		this.id = data.id;
		this.email = data.email;
		this.name = data.name;
		this.status = data.status || 'pending';
		this.earnings = data.earnings || 0;
		this.createdAt = data.createdAt;
		this.updatedAt = data.updatedAt;
		this.isVerified = data.isVerified !== undefined ? data.isVerified : false;
		this.isEnabled = data.isEnabled !== undefined ? data.isEnabled : true;
	}

	// Create a new seller
	static async create(sellerData) {
		const seller = await createItem(TABLES.SELLERS, sellerData);
		return new Seller(seller);
	}

	// Find seller by ID
	static async findById(id) {
		const seller = await getItemById(TABLES.SELLERS, id);
		return seller ? new Seller(seller) : null;
	}

	// Find seller by email
	static async findOne(conditions) {
		if (conditions.email) {
			const seller = await getItemByEmail(TABLES.SELLERS, conditions.email);
			return seller ? new Seller(seller) : null;
		}
		return null;
	}

	// Update seller
	async save() {
		if (this.id) {
			// Update existing seller
			const updates = {};
			if (this.email !== undefined) updates.email = this.email;
			if (this.name !== undefined) updates.name = this.name;
			if (this.status !== undefined) updates.status = this.status;
			if (this.earnings !== undefined) updates.earnings = this.earnings;
			if (this.isVerified !== undefined) updates.isVerified = this.isVerified;
			if (this.isEnabled !== undefined) updates.isEnabled = this.isEnabled;

			const updatedSeller = await updateItem(TABLES.SELLERS, this.id, updates);
			Object.assign(this, updatedSeller);
			return this;
		} else {
			// Create new seller
			const sellerData = {
				email: this.email,
				name: this.name,
				status: this.status,
				earnings: this.earnings,
				isVerified: this.isVerified,
				isEnabled: this.isEnabled,
			};
			const seller = await Seller.create(sellerData);
			Object.assign(this, seller);
			return this;
		}
	}

	// Delete seller
	async remove() {
		if (this.id) {
			await deleteItem(TABLES.SELLERS, this.id);
			return true;
		}
		return false;
	}
}

module.exports = Seller;
