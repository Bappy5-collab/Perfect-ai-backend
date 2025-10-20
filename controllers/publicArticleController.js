const { sendResponse, sendResponseMsg } = require('@utils/common');
const { articleService } = require('@services');

const listAll = async (req, res, next) => {
	try {
		let { status, category, limit, page } = req.query;

		limit = parseInt(limit) || 50;
		page = parseInt(page) || 1;

		const { data, pagination } = await articleService.getAll({ status, category, limit, page });
		return sendResponse(res, { data, pagination });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getAllArticles = async (req, res, next) => {
	try {
		let { status = 'all', category } = req.query;

		const { data } = await articleService.getAll({ status, category, limit: 1000, page: 1 });
		return sendResponse(res, { data });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const listArticleTypes = async (req, res, next) => {
	try {
		return sendResponse(res, { data: ['blog', 'news', 'product', 'general'] });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getArticleDetails = async (req, res, next) => {
	try {
		const { id } = req.params;

		const articleExists = await articleService.getArticleById(id, '-createdAt -updatedAt -__v -likes -views -slug');

		if (!articleExists) {
			return sendResponseMsg(res, 'Article not found', false, 404);
		}

		// Increment view count automatically for public access
		await articleService.incrementArticleView(id);

		// Get fresh article data with updated view count
		const updatedArticle = await articleService.getArticleById(id, '-createdAt -updatedAt -__v -slug');

		return sendResponse(res, { data: updatedArticle });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const toggleArticleLike = async (req, res, next) => {
	try {
		const { id } = req.params;

		// Check if article exists
		const articleExists = await articleService.getArticleById(id);
		if (!articleExists) {
			return sendResponseMsg(res, 'Article not found', false, 404);
		}

		// Toggle like and get updated count
		const totalLikes = await articleService.toggleArticleLike(id);

		return sendResponse(res, { 
			message: 'Article liked successfully',
			data: {
				totalLikes: totalLikes
			}
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	listAll,
	getAllArticles,
	listArticleTypes,
	getArticleDetails,
	toggleArticleLike,
};
