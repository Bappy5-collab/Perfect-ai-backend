const { sendResponse, sendResponseMsg } = require('@utils/common');
const { productService } = require('@services');

const listAll = async (req, res, next) => {
	try {
		const page = parseInt(req.query.page) || 1;
		const limit = 1000;
		
		// Extract filters from query parameters
		const filters = {};
		if (req.query.categoryId) filters.categoryId = req.query.categoryId;
		if (req.query.subCategoryId) filters.subCategoryId = req.query.subCategoryId;
		if (req.query.subsubCategoryId) filters.subsubCategoryId = req.query.subsubCategoryId;
		if (req.query.sellerId) filters.sellerId = req.query.sellerId;
		if (req.query.platform) filters.platform = req.query.platform;
		if (req.query.audience) filters.audience = req.query.audience;
		if (req.query.language) filters.language = req.query.language;
		
		// Public endpoints only show approved products
		filters.status = 'approved';

		const { data, pagination } = await productService.getAll(page, limit, filters);
		return sendResponse(res, {
			data,
			pagination,
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const details = async (req, res, next) => {
	try {
		const { productID } = req.params;
		const product = await productService.getProductById(productID);
		
		// Only show approved products in public endpoints
		if (!product || product.status !== 'approved') {
			return sendResponseMsg(res, 'Product not found', false, 404);
		}
		
		return sendResponse(res, { data: product });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByCategory = async (req, res, next) => {
	try {
		const { categoryId } = req.params;
		const products = await productService.getProductsByCategoryId(categoryId);
		
		// Filter only approved products
		const approvedProducts = products.filter(product => product.status === 'approved');
		
		return sendResponse(res, { data: approvedProducts });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getBySubCategory = async (req, res, next) => {
	try {
		const { subCategoryId } = req.params;
		const products = await productService.getProductsBySubCategoryId(subCategoryId);
		
		// Filter only approved products
		const approvedProducts = products.filter(product => product.status === 'approved');
		
		return sendResponse(res, { data: approvedProducts });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getBySubSubCategory = async (req, res, next) => {
	try {
		const { subsubCategoryId } = req.params;
		const products = await productService.getProductsBySubSubCategoryId(subsubCategoryId);
		
		// Filter only approved products
		const approvedProducts = products.filter(product => product.status === 'approved');
		
		return sendResponse(res, { data: approvedProducts });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getBySeller = async (req, res, next) => {
	try {
		const { sellerId } = req.params;
		const products = await productService.getProductsBySellerId(sellerId);
		
		// Filter only approved products
		const approvedProducts = products.filter(product => product.status === 'approved');
		
		return sendResponse(res, { data: approvedProducts });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByPlatform = async (req, res, next) => {
	try {
		const { platform } = req.params;
		const products = await productService.getProductsByPlatform(platform);
		
		// Filter only approved products
		const approvedProducts = products.filter(product => product.status === 'approved');
		
		return sendResponse(res, { data: approvedProducts });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByTargetAudience = async (req, res, next) => {
	try {
		const { audience } = req.params;
		const products = await productService.getProductsByTargetAudience(audience);
		
		// Filter only approved products
		const approvedProducts = products.filter(product => product.status === 'approved');
		
		return sendResponse(res, { data: approvedProducts });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByLanguage = async (req, res, next) => {
	try {
		const { language } = req.params;
		const products = await productService.getProductsByLanguage(language);
		
		// Filter only approved products
		const approvedProducts = products.filter(product => product.status === 'approved');
		
		return sendResponse(res, { data: approvedProducts });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	listAll,
	details,
	getByCategory,
	getBySubCategory,
	getBySubSubCategory,
	getBySeller,
	getByPlatform,
	getByTargetAudience,
	getByLanguage,
};
