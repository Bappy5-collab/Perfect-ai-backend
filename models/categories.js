const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, getItemBySlug, updateItem, deleteItem, queryByField } = require('@utils/dynamodb');

// Category model for DynamoDB
class Category {
	constructor(data = {}) {
		// Assign all data properties to allow dynamic fields
		Object.assign(this, data);
		
		// Set defaults for required fields
		this.level = this.level || 1;
		this.path = this.path || [];
		this.isEnabled = this.isEnabled !== undefined ? this.isEnabled : true;
		
		// Ensure required fields exist
		if (!this.name) {
			throw new Error('Category name is required');
		}
		if (!this.level) {
			throw new Error('Category level is required');
		}
	}

	// Create a new category
	static async create(categoryData) {
		console.log({categoryData})
		// Set level and path based on parent
		if (categoryData.parentId) {
			const parent = await Category.findById(categoryData.parentId);
			if (!parent) {
				throw new Error('Invalid parentId');
			}
			categoryData.level = parent.level + 1;
			categoryData.path = [...parent.path, parent.id];
		} else {
			categoryData.level = 1;
			categoryData.path = [];
		}

		const category = await createItem(TABLES.CATEGORIES, categoryData);
		return new Category(category);
	}

	// Find category by ID
	static async findById(id) {
		const category = await getItemById(TABLES.CATEGORIES, id);
		return category ? new Category(category) : null;
	}

	// Find category by slug
	static async findOne(conditions) {
		if (conditions.slug) {
			const category = await getItemBySlug(TABLES.CATEGORIES, conditions.slug);
			return category ? new Category(category) : null;
		}
		return null;
	}

	// Find categories by parent ID
	static async findByParentId(parentId) {
		const categories = await queryByField(TABLES.CATEGORIES, 'parent-index', 'parentId', parentId);
		return categories.map(cat => new Category(cat));
	}

	// Update category
	async save() {
		if (this.id) {
			// Update existing category - include all properties except internal ones
			const updates = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					updates[key] = value;
				}
			}

			const updatedCategory = await updateItem(TABLES.CATEGORIES, this.id, updates);
			Object.assign(this, updatedCategory);
			return this;
		} else {
			// Create new category - include all properties except internal ones
			const categoryData = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					categoryData[key] = value;
				}
			}
			const category = await Category.create(categoryData);
			Object.assign(this, category);
			return this;
		}
	}

	// Delete category
	async remove() {
		if (this.id) {
			await deleteItem(TABLES.CATEGORIES, this.id);
			return true;
		}
		return false;
	}
}

module.exports = Category;
