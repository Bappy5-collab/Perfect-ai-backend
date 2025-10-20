const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, getItemBySlug, updateItem, deleteItem, queryByField } = require('@utils/dynamodb');

// Academy model for DynamoDB
class Academy {
	constructor(data = {}) {
		// Assign all data properties to allow dynamic fields
		Object.assign(this, data);
		
		// Set defaults for required fields
		this.seoConfig = this.seoConfig || {};
		this.status = this.status || 'draft';
		this.academyType = this.academyType || 'general';
		this.tags = this.tags || [];
		this.likes = this.likes || 0;
		this.views = this.views || 0;
		
		// Ensure required fields exist
		if (!this.title) {
			throw new Error('Academy title is required');
		}
	}

	// Create a new academy item
	static async create(academyData) {
		const academy = await createItem(TABLES.ACADEMY, academyData);
		return new Academy(academy);
	}

	// Find academy item by ID
	static async findById(id) {
		const academy = await getItemById(TABLES.ACADEMY, id);
		return academy ? new Academy(academy) : null;
	}

	// Find academy item by slug
	static async findOne(conditions) {
		if (conditions.slug) {
			const academy = await getItemBySlug(TABLES.ACADEMY, conditions.slug);
			return academy ? new Academy(academy) : null;
		}
		return null;
	}

	// Find academy items by status and publish date
	static async findByStatusAndPublishDate(status, publishDate) {
		const academyItems = await queryByField(TABLES.ACADEMY, 'status-publishDate-index', 'status', status, {
			filterExpression: 'publishDate <= :publishDate',
			expressionAttributeValues: { ':publishDate': publishDate }
		});
		return academyItems.map(academy => new Academy(academy));
	}

	// Find academy items by category and status
	static async findByCategoryAndStatus(category, status) {
		const academyItems = await queryByField(TABLES.ACADEMY, 'category-status-index', 'category', category, {
			filterExpression: 'status = :status',
			expressionAttributeValues: { ':status': status }
		});
		return academyItems.map(academy => new Academy(academy));
	}

	// Find featured academy items
	static async findFeatured() {
		const academyItems = await queryByField(TABLES.ACADEMY, 'featured-index', 'isFeatured', 'true');
		return academyItems.map(academy => new Academy(academy));
	}

	// Update academy item
	async save() {
		if (this.id) {
			// Update existing academy item - include all properties except internal ones
			const updates = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					updates[key] = value;
				}
			}

			const updatedAcademy = await updateItem(TABLES.ACADEMY, this.id, updates);
			Object.assign(this, updatedAcademy);
			return this;
		} else {
			// Create new academy item - include all properties except internal ones
			const academyData = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					academyData[key] = value;
				}
			}
			const academy = await Academy.create(academyData);
			Object.assign(this, academy);
			return this;
		}
	}

	// Delete academy item
	async remove() {
		if (this.id) {
			await deleteItem(TABLES.ACADEMY, this.id);
			return true;
		}
		return false;
	}
}

module.exports = Academy;
