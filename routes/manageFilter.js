const express = require('express');
const router = express.Router();
const { 
	updateFilterConfiguration,
	updateFilterSection,
	addFilterItem,
	removeFilterItem,
	toggleFilterItem,
	resetToDefault,
	initializeFilter
} = require('@controllers/manageFilterController');
const { authenticate } = require('@middlewares');

// Apply authentication middleware to all routes
router.use(authenticate);

// Admin routes - authentication required
router.put('/filters', updateFilterConfiguration);
router.put('/filters/:sectionName', updateFilterSection);
router.post('/filters/:sectionName/items', addFilterItem);
router.delete('/filters/:sectionName/items/:itemIndex', removeFilterItem);
router.patch('/filters/:sectionName/items/:itemIndex/toggle', toggleFilterItem);
router.post('/filters/reset', resetToDefault);
router.post('/filters/initialize', initializeFilter);

module.exports = router;
