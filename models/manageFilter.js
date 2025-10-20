const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, updateItem, scanItems } = require('@utils/dynamodb');

// ManageFilter model for DynamoDB
class ManageFilter {
	constructor(data = {}) {
		// Assign all data properties to allow dynamic fields
		Object.assign(this, data);
		
		// Set defaults for required fields
		this.isEnabled = this.isEnabled !== undefined ? this.isEnabled : true;
		
		// Ensure required fields exist
		if (!this.name) {
			throw new Error('Filter name is required');
		}
	}

	// Create a new filter configuration
	static async create(filterData) {
		// Check if filters already exist (only one should exist)
		const existingFilters = await ManageFilter.getAll();
		if (existingFilters.length > 0) {
			throw new Error('Filter configuration already exists. Only one configuration is allowed.');
		}

		const filter = await createItem(TABLES.MANAGE_FILTERS, filterData);
		return new ManageFilter(filter);
	}

	// Find filter by ID
	static async findById(id) {
		const filter = await getItemById(TABLES.MANAGE_FILTERS, id);
		return filter ? new ManageFilter(filter) : null;
	}

	// Get all filters (should only be one)
	static async getAll() {
		const filters = await scanItems(TABLES.MANAGE_FILTERS);
		return filters.map(filter => new ManageFilter(filter));
	}

	// Get the single filter configuration
	static async getSingle() {
		const filters = await ManageFilter.getAll();
		return filters.length > 0 ? filters[0] : null;
	}

	// Update filter
	async save() {
		if (this.id) {
			// Update existing filter - include all properties except internal ones
			const updates = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					updates[key] = value;
				}
			}

			const updatedFilter = await updateItem(TABLES.MANAGE_FILTERS, this.id, updates);
			Object.assign(this, updatedFilter);
			return this;
		} else {
			// Create new filter - include all properties except internal ones
			const filterData = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					filterData[key] = value;
				}
			}
			const filter = await ManageFilter.create(filterData);
			Object.assign(this, filter);
			return this;
		}
	}

	// Delete filter
	async remove() {
		if (this.id) {
			const { deleteItem } = require('@utils/dynamodb');
			await deleteItem(TABLES.MANAGE_FILTERS, this.id);
			return true;
		}
		return false;
	}

	// Initialize default filter configuration
	static async initializeDefault() {
		const existingFilters = await ManageFilter.getAll();
		if (existingFilters.length > 0) {
			return existingFilters[0];
		}

		const defaultData = {
			name: 'Default Filter Configuration',
			profileFilters: [
				{ label: 'Social', enabled: true },
				{ label: 'Email', enabled: true },
				{ label: 'Content', enabled: true },
				{ label: 'Lead', enabled: true },
				{ label: 'Brand', enabled: true },
				{ label: 'New Option', enabled: false }
			],
			goalFilters: [
				{ label: 'Automat', enabled: true },
				{ label: 'Generate', enabled: true },
				{ label: 'Generate Co', enabled: true },
				{ label: 'Write Ar', enabled: true }
			],
			priorityFilters: [
				{ label: 'Saving T', enabled: true },
				{ label: 'Be Product', enabled: true }
			],
			popupData: {
				checkboxes: [false, false, false, false, false, false, false, false],
				values: [0, 500],
				selectedCircle: null,
				dropdown: 'lorem ipsum lorem ipsum'
			}
		};

		return await ManageFilter.create(defaultData);
	}
}

module.exports = ManageFilter;
