const Academy = require('@models/academy');
const { scanItems } = require('@utils/dynamodb');
const { TABLES } = require('@config/dynamodb');

const createAcademy = async data => {
	return await Academy.create(data);
};

const updateAcademy = async (id, data) => {
	const academy = await Academy.findById(id);
	if (!academy) {
		throw new Error('Academy item not found');
	}
	
	Object.assign(academy, data);
	return await academy.save();
};

const deleteAcademy = async id => {
	const academy = await Academy.findById(id);
	if (!academy) {
		throw new Error('Academy item not found');
	}
	
	return await academy.remove();
};

const getAcademyById = async (id, select = null) => {
	const academy = await Academy.findById(id);
	if (!academy) return null;
	
	// For DynamoDB, we'll return the full academy item and let the controller handle field selection
	return academy;
};

const getAll = async ({ status, category, page, limit }) => {
	const skip = (page - 1) * limit;
	
	// Get all academy items
	let allAcademyItems = await scanItems(TABLES.ACADEMY);
	
	// Apply filters
	if (status !== 'all') {
		allAcademyItems = allAcademyItems.filter(academy => academy.status === status);
	}
	
	if (category) {
		allAcademyItems = allAcademyItems.filter(academy => academy.category === category);
	}
	
	// Sort by createdAt (newest first)
	allAcademyItems.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
	
	// Apply pagination
	const paginatedAcademyItems = allAcademyItems.slice(skip, skip + limit);
	
	// Transform to include only needed fields
	const items = paginatedAcademyItems.map(academy => ({
		id: academy.id,
		title: academy.title,
		description: academy.description,
		category: academy.category,
		publishDate: academy.publishDate,
		status: academy.status,
		likes: academy.likes,
		views: academy.views,
		image: academy.image,
	}));

	return {
		data: items,
		pagination: {
			total: allAcademyItems.length,
			page,
			pages: Math.ceil(allAcademyItems.length / limit),
		},
	};
};

const getAcademyIDsByCategoryId = async (category, page = 1, limit = 10) => {
	const academyItems = await Academy.findByCategoryAndStatus(category, 'published');
	return academyItems.map(academy => ({ id: academy.id }));
};

module.exports = {
	getAll,
	createAcademy,
	updateAcademy,
	deleteAcademy,
	getAcademyById,
	getAcademyIDsByCategoryId
};
