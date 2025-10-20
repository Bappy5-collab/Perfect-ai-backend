const { sendResponse, sendResponseMsg, generateUniqueSlug } = require('@utils/common');
const { articleService } = require('@services');
const ArticleModel = require('@models/articles');

// Helper function to convert Date objects to ISO strings recursively
const convertDatesToStrings = (obj) => {
	if (obj === null || obj === undefined) return obj;
	
	if (obj instanceof Date) {
		return obj.toISOString();
	}
	
	if (Array.isArray(obj)) {
		return obj.map(item => convertDatesToStrings(item));
	}
	
	if (typeof obj === 'object') {
		const converted = {};
		for (const [key, value] of Object.entries(obj)) {
			converted[key] = convertDatesToStrings(value);
		}
		return converted;
	}
	
	return obj;
};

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

const listArticleTypes = async (req, res, next) => {
	try {
		return sendResponse(res, { data: ['blog', 'news', 'product', 'general'] });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const uploadImage = async (req, res, next) => {
	try {
		if (!req.file) {
			return sendResponseMsg(res, 'No file uploaded', false, 400);
		}
		return sendResponse(res, {
			message: 'File uploaded successfully',
			file: {
				url: req.file.location,
				key: req.file.key,
			},
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const createArticle = async (req, res, next) => {
	try {
		// Debug: Log the original request body
		console.log('Original request body:', JSON.stringify(req.body, null, 2));
		
		// Check for Date objects in the request body
		const checkForDates = (obj, path = '') => {
			if (obj === null || obj === undefined) return;
			if (obj instanceof Date) {
				console.log(`Found Date object at path: ${path}`, obj);
			}
			if (Array.isArray(obj)) {
				obj.forEach((item, index) => checkForDates(item, `${path}[${index}]`));
			}
			if (typeof obj === 'object') {
				Object.entries(obj).forEach(([key, value]) => {
					checkForDates(value, path ? `${path}.${key}` : key);
				});
			}
		};
		
		checkForDates(req.body);
		
		// First, convert any Date objects in the entire request body
		const sanitizedBody = convertDatesToStrings(req.body);
		console.log('Sanitized request body:', JSON.stringify(sanitizedBody, null, 2));
		
		// Start with all sanitized request body data to allow dynamic fields
		const data = { ...sanitizedBody };

		// Debug: Log the extracted data
		console.log('Extracted data before processing:', JSON.stringify(data, null, 2));

		// Convert any Date objects to ISO strings
		if (data.publishDate instanceof Date) {
			data.publishDate = data.publishDate.toISOString();
		}

		if (!data.publishDate && data.status !== 'scheduled') data.publishDate = new Date().toISOString();

		// create slug from title
		data.slug = await generateUniqueSlug(data.title, ArticleModel);
		data.author = req.user.id;

		if (Array.isArray(data.tags)) {
		    data.tags = data.tags.map(tag => tag.trim().toLowerCase());
		}
		
		// Convert all Date objects in the data to strings
		const processedData = convertDatesToStrings(data);
		
		// Debug: Log the data being sent to DynamoDB
		console.log('Data being sent to DynamoDB:', JSON.stringify(processedData, null, 2));
		
		const article = await articleService.createArticle(processedData);
		return sendResponse(res, { data: article });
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

		// Increment view count automatically
		await articleService.incrementArticleView(id);

		// Get fresh article data with updated view count
		const updatedArticle = await articleService.getArticleById(id, '-createdAt -updatedAt -__v -slug');

		return sendResponse(res, { data: updatedArticle });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getArticleDetailsBySlug = async (req, res, next) => {
	try {
		const { slug } = req.params;

		const articleExists = await articleService.getArticleBySlug(slug, '-createdAt -updatedAt -__v -likes -views -slug');

		if (!articleExists) {
			return sendResponseMsg(res, 'Article not found', false, 404);
		}

		// Increment view count automatically
		await articleService.incrementArticleView(articleExists.id);

		// Get fresh article data with updated view count
		const updatedArticle = await articleService.getArticleBySlug(slug, '-createdAt -updatedAt -__v -slug');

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

const updateArticle = async (req, res, next) => {
	try {
		const { id } = req.params;

		const articleExists = await articleService.getArticleById(id, 'title');

		if (!articleExists) {
			return sendResponseMsg(res, 'Article not found', false, 404);
		}

		// Include all fields from request body to allow dynamic fields
		const data = { ...req.body };

		if (!data.publishDate && data.status !== 'scheduled') data.publishDate = new Date().toISOString();

		if(data.status !== 'scheduled') data.publishDate = new Date().toISOString();

		// console.log('articleExists.title', articleExists.title)
		// console.log('data.title', data.title)

		if(articleExists.title != data.title){

			data.slug = await generateUniqueSlug(data.title, ArticleModel)
		}

		if (Array.isArray(data.tags)) {
		    data.tags = data.tags.map(tag => tag.trim().toLowerCase());
		}

		// Convert all Date objects in the data to strings
		const processedData = convertDatesToStrings(data);

		const article = await articleService.updateArticle(id, processedData);
		return sendResponse(res, { data: article });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const deleteArticle = async (req, res, next) => {
	try {
		const { id } = req.params;

		const articleExists = await articleService.getArticleById(id);

		if (!articleExists) {
			return sendResponseMsg(res, 'Article not found', false, 404);
		}

		await articleService.deleteArticle(id);

		return sendResponseMsg(res, 'Article deleted successfully');
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	listAll,
	uploadImage,
	createArticle,
	deleteArticle,
	updateArticle,
	listArticleTypes,
	getArticleDetails,
	getArticleDetailsBySlug,
	toggleArticleLike
};
