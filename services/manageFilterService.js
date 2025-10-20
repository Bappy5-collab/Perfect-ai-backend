const ManageFilter = require('@models/manageFilter');

class ManageFilterService {
	// Get the single filter configuration
	async getFilterConfiguration() {
		try {
			let filter = await ManageFilter.getSingle();
			
			// If no filter exists, initialize with default values
			if (!filter) {
				filter = await ManageFilter.initializeDefault();
			}
			
			return filter;
		} catch (error) {
			console.error('Error getting filter configuration:', error);
			throw error;
		}
	}

	// Update filter configuration
	async updateFilterConfiguration(updateData) {
		try {
			let filter = await ManageFilter.getSingle();
			
			// If no filter exists, create one with the provided data
			if (!filter) {
				filter = new ManageFilter(updateData);
			} else {
				// Update existing filter
				Object.assign(filter, updateData);
			}
			
			// Save the filter
			await filter.save();
			return filter;
		} catch (error) {
			console.error('Error updating filter configuration:', error);
			throw error;
		}
	}

	// Reset filter configuration to default
	async resetToDefault() {
		try {
			// Delete existing filters
			const existingFilters = await ManageFilter.getAll();
			for (const filter of existingFilters) {
				await filter.remove();
			}
			
			// Initialize with default values
			const defaultFilter = await ManageFilter.initializeDefault();
			return defaultFilter;
		} catch (error) {
			console.error('Error resetting filter configuration:', error);
			throw error;
		}
	}

	// Get specific filter section
	async getFilterSection(sectionName) {
		try {
			const filter = await this.getFilterConfiguration();
			
			if (!filter[sectionName]) {
				throw new Error(`Filter section '${sectionName}' not found`);
			}
			
			return filter[sectionName];
		} catch (error) {
			console.error(`Error getting filter section '${sectionName}':`, error);
			throw error;
		}
	}

	// Update specific filter section
	async updateFilterSection(sectionName, sectionData) {
		try {
			const filter = await this.getFilterConfiguration();
			
			if (!filter[sectionName]) {
				throw new Error(`Filter section '${sectionName}' not found`);
			}
			
			// Update only the specific section
			filter[sectionName] = sectionData;
			await filter.save();
			
			return filter;
		} catch (error) {
			console.error(`Error updating filter section '${sectionName}':`, error);
			throw error;
		}
	}

	// Add new filter item to a section
	async addFilterItem(sectionName, itemData) {
		try {
			const filter = await this.getFilterConfiguration();
			
			if (!filter[sectionName] || !Array.isArray(filter[sectionName])) {
				throw new Error(`Filter section '${sectionName}' is not an array or doesn't exist`);
			}
			
			// Add new item to the section
			filter[sectionName].push(itemData);
			await filter.save();
			
			return filter;
		} catch (error) {
			console.error(`Error adding filter item to '${sectionName}':`, error);
			throw error;
		}
	}

	// Remove filter item from a section
	async removeFilterItem(sectionName, itemIndex) {
		try {
			const filter = await this.getFilterConfiguration();
			
			if (!filter[sectionName] || !Array.isArray(filter[sectionName])) {
				throw new Error(`Filter section '${sectionName}' is not an array or doesn't exist`);
			}
			
			if (itemIndex < 0 || itemIndex >= filter[sectionName].length) {
				throw new Error(`Invalid item index: ${itemIndex}`);
			}
			
			// Remove item from the section
			filter[sectionName].splice(itemIndex, 1);
			await filter.save();
			
			return filter;
		} catch (error) {
			console.error(`Error removing filter item from '${sectionName}':`, error);
			throw error;
		}
	}

	// Toggle filter item enabled status
	async toggleFilterItem(sectionName, itemIndex) {
		try {
			const filter = await this.getFilterConfiguration();
			
			if (!filter[sectionName] || !Array.isArray(filter[sectionName])) {
				throw new Error(`Filter section '${sectionName}' is not an array or doesn't exist`);
			}
			
			if (itemIndex < 0 || itemIndex >= filter[sectionName].length) {
				throw new Error(`Invalid item index: ${itemIndex}`);
			}
			
			// Toggle enabled status
			filter[sectionName][itemIndex].enabled = !filter[sectionName][itemIndex].enabled;
			await filter.save();
			
			return filter;
		} catch (error) {
			console.error(`Error toggling filter item in '${sectionName}':`, error);
			throw error;
		}
	}
}

module.exports = new ManageFilterService();
