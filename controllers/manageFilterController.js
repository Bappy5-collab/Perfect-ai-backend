const { sendResponse, sendResponseMsg } = require('@utils/common');
const { manageFilterService } = require('@services');

// Get the complete filter configuration (public)
const getFilterConfiguration = async (req, res, next) => {
	try {
		const filter = await manageFilterService.getFilterConfiguration();
		return sendResponse(res, {
			data: filter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Get specific filter section (public)
const getFilterSection = async (req, res, next) => {
	try {
		const { sectionName } = req.params;
		
		if (!sectionName) {
			return sendResponseMsg(res, 'Section name is required', false, 400);
		}

		const section = await manageFilterService.getFilterSection(sectionName);
		return sendResponse(res, {
			data: section,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Update the complete filter configuration (admin only)
const updateFilterConfiguration = async (req, res, next) => {
	try {
		const updateData = req.body;
		
		if (!updateData || Object.keys(updateData).length === 0) {
			return sendResponseMsg(res, 'Update data is required', false, 400);
		}

		const updatedFilter = await manageFilterService.updateFilterConfiguration(updateData);
		return sendResponse(res, {
			message: 'Filter configuration updated successfully',
			data: updatedFilter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Update specific filter section (admin only)
const updateFilterSection = async (req, res, next) => {
	try {
		const { sectionName } = req.params;
		const sectionData = req.body;
		
		if (!sectionName) {
			return sendResponseMsg(res, 'Section name is required', false, 400);
		}
		
		if (!sectionData) {
			return sendResponseMsg(res, 'Section data is required', false, 400);
		}

		const updatedFilter = await manageFilterService.updateFilterSection(sectionName, sectionData);
		return sendResponse(res, {
			message: `Filter section '${sectionName}' updated successfully`,
			data: updatedFilter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Add new filter item to a section (admin only)
const addFilterItem = async (req, res, next) => {
	try {
		const { sectionName } = req.params;
		const itemData = req.body;
		
		if (!sectionName) {
			return sendResponseMsg(res, 'Section name is required', false, 400);
		}
		
		if (!itemData || !itemData.label) {
			return sendResponseMsg(res, 'Item data with label is required', false, 400);
		}

		// Set default enabled status if not provided
		if (itemData.enabled === undefined) {
			itemData.enabled = true;
		}

		const updatedFilter = await manageFilterService.addFilterItem(sectionName, itemData);
		return sendResponse(res, {
			message: `New item added to '${sectionName}' successfully`,
			data: updatedFilter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Remove filter item from a section (admin only)
const removeFilterItem = async (req, res, next) => {
	try {
		const { sectionName, itemIndex } = req.params;
		
		if (!sectionName) {
			return sendResponseMsg(res, 'Section name is required', false, 400);
		}
		
		if (itemIndex === undefined || isNaN(parseInt(itemIndex))) {
			return sendResponseMsg(res, 'Valid item index is required', false, 400);
		}

		const updatedFilter = await manageFilterService.removeFilterItem(sectionName, parseInt(itemIndex));
		return sendResponse(res, {
			message: `Item removed from '${sectionName}' successfully`,
			data: updatedFilter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Toggle filter item enabled status (admin only)
const toggleFilterItem = async (req, res, next) => {
	try {
		const { sectionName, itemIndex } = req.params;
		
		if (!sectionName) {
			return sendResponseMsg(res, 'Section name is required', false, 400);
		}
		
		if (itemIndex === undefined || isNaN(parseInt(itemIndex))) {
			return sendResponseMsg(res, 'Valid item index is required', false, 400);
		}

		const updatedFilter = await manageFilterService.toggleFilterItem(sectionName, parseInt(itemIndex));
		return sendResponse(res, {
			message: `Item status toggled in '${sectionName}' successfully`,
			data: updatedFilter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Reset filter configuration to default (admin only)
const resetToDefault = async (req, res, next) => {
	try {
		const defaultFilter = await manageFilterService.resetToDefault();
		return sendResponse(res, {
			message: 'Filter configuration reset to default successfully',
			data: defaultFilter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Initialize filter configuration (admin only)
const initializeFilter = async (req, res, next) => {
	try {
		const filter = await manageFilterService.getFilterConfiguration();
		return sendResponse(res, {
			message: 'Filter configuration initialized successfully',
			data: filter,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	// Public endpoints
	getFilterConfiguration,
	getFilterSection,
	
	// Admin endpoints
	updateFilterConfiguration,
	updateFilterSection,
	addFilterItem,
	removeFilterItem,
	toggleFilterItem,
	resetToDefault,
	initializeFilter,
};
