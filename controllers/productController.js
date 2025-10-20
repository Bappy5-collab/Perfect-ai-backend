const { sendResponse, sendResponseMsg } = require('@utils/common');
const { categoryService, productService } = require('@services');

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
		if (req.query.status) filters.status = req.query.status;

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

const addOne = async (req, res, next) => {
	try {
		// Start with all request body data to allow dynamic fields
	const data = { ...req.body };

		if (req.user.role == 'admin') {
			data.status = 'approved';
		}

		// Validate category if provided
		if (data.categoryId) {
			const category = await categoryService.getCategoryById(data.categoryId);
			if (!category) {
				return sendResponseMsg(res, 'Category not found', false, 404);
			}
		}

		await productService.createProduct(data);

		return sendResponseMsg(res, 'Product created successfully', true, 201);
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const updateOne = async (req, res, next) => {
	try {
		const { productID } = req.params;
		// Include all fields from request body to allow dynamic fields
		const data = { ...req.body };

		// Validate category if provided
		if (data.categoryId) {
			const category = await categoryService.getCategoryById(data.categoryId);
			if (!category) {
				return sendResponseMsg(res, 'Category not found', false, 404);
			}
		}

		await productService.updateProduct(productID, data);

		return sendResponseMsg(res, 'Product updated successfully');
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const deleteOne = async (req, res, next) => {
	try {
		const { productID } = req.params;
		const deleted = await productService.deleteProduct(productID);

		if(!deleted) {
			return sendResponseMsg(res, 'Product not found', false, 404);
		}
		return sendResponseMsg(res, 'Product deleted successfully');
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const details = async (req, res, next) => {
	try {
		const { productID } = req.params;
		const product = await productService.getProductById(productID);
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
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getBySubCategory = async (req, res, next) => {
	try {
		const { subCategoryId } = req.params;
		const products = await productService.getProductsBySubCategoryId(subCategoryId);
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getBySubSubCategory = async (req, res, next) => {
	try {
		const { subsubCategoryId } = req.params;
		const products = await productService.getProductsBySubSubCategoryId(subsubCategoryId);
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getBySeller = async (req, res, next) => {
	try {
		const { sellerId } = req.params;
		const products = await productService.getProductsBySellerId(sellerId);
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByPlatform = async (req, res, next) => {
	try {
		const { platform } = req.params;
		const products = await productService.getProductsByPlatform(platform);
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByTargetAudience = async (req, res, next) => {
	try {
		const { audience } = req.params;
		const products = await productService.getProductsByTargetAudience(audience);
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByLanguage = async (req, res, next) => {
	try {
		const { language } = req.params;
		const products = await productService.getProductsByLanguage(language);
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getByStatus = async (req, res, next) => {
	try {
		const { status } = req.params;
		const products = await productService.getProductsByStatus(status);
		return sendResponse(res, { data: products });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const uploadMainImage = async (req, res, next) => {
	try {
		if (!req.file) {
			return sendResponseMsg(res, 'No file uploaded', false, 400);
		}
		return sendResponse(res, {
			message: 'File uploaded successfully',
			file: {
				url: req.file.location,
				key: req.file.key
			}
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const uploadScreenshots = async (req, res, next) => {
	try {
		if (!req.files || req.files.length === 0) {
			return sendResponseMsg(res, 'No files uploaded', false, 400);
		}

		return sendResponse(res, {
			message: 'Files uploaded successfully',
			files: req.files.map(file => ({ url: file.location, key: file.key }))
		})
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const uploadVideo = async (req, res, next) => {
	try {
		if (!req.file) {
			return sendResponseMsg(res, 'No video uploaded', false, 400);
		}

		return sendResponse(res, {
			message: 'Video uploaded successfully',
			file: {
				url: req.file.location,
				key: req.file.key
			}
		})
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
}

module.exports = {
	addOne,
	listAll,
	updateOne,
	deleteOne,
	details,
	getByCategory,
	getBySubCategory,
	getBySubSubCategory,
	getBySeller,
	getByPlatform,
	getByTargetAudience,
	getByLanguage,
	getByStatus,
	uploadMainImage,
	uploadScreenshots,
	uploadVideo
};
