const { sendResponse, sendResponseMsg } = require('@utils/common');
const { academyService } = require('@services');

const listAll = async (req, res, next) => {
	try {
		let { status, category, limit, page } = req.query;

		limit = parseInt(limit) || 50;
		page = parseInt(page) || 1;

		const { data, pagination } = await academyService.getAll({ status, category, limit, page });
		return sendResponse(res, { data, pagination });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getAllAcademyItems = async (req, res, next) => {
	try {
		let { status = 'all', category } = req.query;

		const { data } = await academyService.getAll({ status, category, limit: 1000, page: 1 });
		return sendResponse(res, { data });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const listAcademyTypes = async (req, res, next) => {
	try {
		return sendResponse(res, { data: ['course', 'tutorial', 'guide', 'general'] });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getAcademyDetails = async (req, res, next) => {
	try {
		const { id } = req.params;

		const academyExists = await academyService.getAcademyById(id, '-createdAt -updatedAt -__v -likes -views -slug');

		if (!academyExists) {
			return sendResponseMsg(res, 'Academy item not found', false, 404);
		}

		return sendResponse(res, { data: academyExists });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	listAll,
	getAllAcademyItems,
	listAcademyTypes,
	getAcademyDetails,
};
