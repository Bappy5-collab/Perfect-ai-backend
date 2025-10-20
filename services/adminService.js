const model = require('../models/admins');
const sellerModel = require('../models/sellers');
const { scanItems } = require('../utils/dynamodb');
const { TABLES } = require('../config/dynamodb');

const createOne = async ({ email, password, name, role, isEnabled = true }) => {
	return await model.create({ email, password, name, role, isEnabled });
};

const findOneByField = async field => {
	return await model.findOne(field);
};

const findOneById = async id => {
	return await model.findById(id);
};

const findOneByEmail = async email => {
	return await findOneByField({ email });
};

const findAdminAndSellerById = async id => {
    try {
        // Find admin by ID
        const admin = await findOneById(id);
        if (!admin) {
            throw new Error('Admin not found');
        }

        // Find seller by admin's email
        const seller = await sellerModel.findOne({email: admin.email});

        return {
            admin,
            seller: seller || null // Return null if no seller is found
        };
    } catch (error) {
        throw new Error(`Failed to fetch admin and seller: ${error.message}`);
    }
};

/**
 * Find all admins with pagination and filtering
 */
const findAllWithPagination = async (paginationOptions = {}, filterOptions = {}) => {
	const { page = 1, limit = 10 } = paginationOptions;
	const { role, isEnabled, search } = filterOptions;

	// Build filter expression
	let filterExpression = '';
	const expressionAttributeValues = {};
	const expressionAttributeNames = {};

	if (role) {
		filterExpression += '#role = :role';
		expressionAttributeNames['#role'] = 'role';
		expressionAttributeValues[':role'] = role;
	}

	if (isEnabled !== undefined) {
		if (filterExpression) filterExpression += ' AND ';
		filterExpression += '#isEnabled = :isEnabled';
		expressionAttributeNames['#isEnabled'] = 'isEnabled';
		expressionAttributeValues[':isEnabled'] = isEnabled;
	}

	if (search) {
		if (filterExpression) filterExpression += ' AND ';
		filterExpression += '(contains(#name, :search) OR contains(#email, :search))';
		expressionAttributeNames['#name'] = 'name';
		expressionAttributeNames['#email'] = 'email';
		expressionAttributeValues[':search'] = search;
	}

	// Get all admins with filters
	const scanOptions = {
		filterExpression: filterExpression || undefined,
		expressionAttributeValues: Object.keys(expressionAttributeValues).length > 0 ? expressionAttributeValues : undefined,
		expressionAttributeNames: Object.keys(expressionAttributeNames).length > 0 ? expressionAttributeNames : undefined
	};

	const allAdmins = await scanItems(TABLES.ADMINS, scanOptions);

	// Sort by createdAt (newest first)
	allAdmins.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

	// Calculate pagination
	const totalItems = allAdmins.length;
	const totalPages = Math.ceil(totalItems / limit);
	const offset = (page - 1) * limit;
	const admins = allAdmins.slice(offset, offset + limit);

	return {
		admins,
		pagination: {
			currentPage: page,
			totalPages,
			totalItems,
			itemsPerPage: limit,
			hasNextPage: page < totalPages,
			hasPrevPage: page > 1
		}
	};
};

/**
 * Update admin by ID
 */
const updateOne = async (id, updateData) => {
	const admin = await model.findById(id);
	if (!admin) {
		throw new Error('Admin not found');
	}

	// Update the admin object with new data
	Object.assign(admin, updateData);
	
	// Save the updated admin
	return await admin.save();
};

/**
 * Delete admin by ID
 */
const deleteOne = async (id) => {
	const admin = await model.findById(id);
	if (!admin) {
		throw new Error('Admin not found');
	}

	return await admin.remove();
};

/**
 * Get admin statistics
 */
const getAdminStats = async () => {
	const allAdmins = await scanItems(TABLES.ADMINS);
	
	const stats = {
		total: allAdmins.length,
		enabled: allAdmins.filter(admin => admin.isEnabled).length,
		disabled: allAdmins.filter(admin => !admin.isEnabled).length,
		byRole: {}
	};

	// Count by role
	allAdmins.forEach(admin => {
		const role = admin.role || 'admin';
		stats.byRole[role] = (stats.byRole[role] || 0) + 1;
	});

	return stats;
};

module.exports = {
	createOne,
	findOneByField,
	findOneById,
	findOneByEmail,
	findAdminAndSellerById,
	findAllWithPagination,
	updateOne,
	deleteOne,
	getAdminStats
};
