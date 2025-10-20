const express = require('express');
const router = express.Router();
const { 
	getFilterConfiguration, 
	getFilterSection 
} = require('@controllers/manageFilterController');

// Public routes - no authentication required
router.get('/filters', getFilterConfiguration);
router.get('/filters/:sectionName', getFilterSection);

module.exports = router;
