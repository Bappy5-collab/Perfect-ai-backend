const { sendResponse, sendResponseMsg } = require('@utils/common');
const { categoryService } = require('@services');
const { scanItems } = require('@utils/dynamodb');
const { TABLES } = require('@config/dynamodb');

const listTree = async (req, res, next) => {
	try {
		const data = await categoryService.getCategoryTreeRecursive();
		return sendResponse(res, {
			data,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getAllCategories = async (req, res, next) => {
	try {
		const allCategories = await scanItems(TABLES.CATEGORIES);
		return sendResponse(res, { data: allCategories });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const listAllCategoriesForList = async (req, res, next) => {
	try {
		const { level = 1, parentId } = req.params;

		if (level > 1 && !parentId) return sendResponseMsg(res, 'Parent category id is required', false, 400);

		const categories = await categoryService.listAllCategoriesForList({ level, parentId });
		return sendResponse(res, { data: categories });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getCategoryById = async (req, res, next) => {
	try {
		const { id } = req.params;

		const categoryExists = await categoryService.getCategoryById(id);

		if (!categoryExists) {
			return sendResponseMsg(res, 'Category not found', false, 404);
		}

		return sendResponse(res, { data: categoryExists });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	listTree,
	getAllCategories,
	listAllCategoriesForList,
	getCategoryById,
};
