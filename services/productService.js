const Product = require('@models/products');
const { generateUniqueSlug } = require('@utils/common');
const { scanItems } = require('@utils/dynamodb');
const { TABLES } = require('@config/dynamodb');

const getProductById = async id => {
	return await Product.findById(id);
};

const getProductsByCategoryId = async categoryId => {
	return await Product.findByCategoryId(categoryId);
};

const getProductsBySubCategoryId = async subCategoryId => {
	return await Product.findBySubCategoryId(subCategoryId);
};

const getProductsBySubSubCategoryId = async subsubCategoryId => {
	return await Product.findBySubSubCategoryId(subsubCategoryId);
};

const getProductsBySellerId = async sellerId => {
	return await Product.findBySellerId(sellerId);
};

const getProductsByPlatform = async platform => {
	return await Product.findByPlatform(platform);
};

const getProductsByTargetAudience = async audience => {
	return await Product.findByTargetAudience(audience);
};

const getProductsByLanguage = async language => {
	return await Product.findByLanguage(language);
};

const getProductsByStatus = async status => {
	return await Product.findByStatus(status);
};

const getAll = async (page = 1, limit = 10, filters = {}) => {
	const skip = (page - 1) * limit;
	
	// Get all products
	let allProducts = await scanItems(TABLES.PRODUCTS);
	
	// Apply filters
	if (filters.categoryId) {
		allProducts = allProducts.filter(product => product.categoryId === filters.categoryId);
	}
	if (filters.subCategoryId) {
		allProducts = allProducts.filter(product => product.subCategoryId === filters.subCategoryId);
	}
	if (filters.subsubCategoryId) {
		allProducts = allProducts.filter(product => product.subsubCategoryId === filters.subsubCategoryId);
	}
	if (filters.sellerId) {
		allProducts = allProducts.filter(product => product.sellerId === filters.sellerId);
	}
	if (filters.platform) {
		allProducts = allProducts.filter(product => 
			product.platforms && product.platforms.includes(filters.platform)
		);
	}
	if (filters.audience) {
		allProducts = allProducts.filter(product => 
			product.targetAudience && product.targetAudience.includes(filters.audience)
		);
	}
	if (filters.language) {
		allProducts = allProducts.filter(product => 
			product.supportedLanguages && product.supportedLanguages.includes(filters.language)
		);
	}
	if (filters.status) {
		allProducts = allProducts.filter(product => product.status === filters.status);
	}
	
	// Sort by createdAt (newest first) and apply pagination
	const sortedProducts = allProducts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
	const paginatedProducts = sortedProducts.slice(skip, skip + limit);
	
	// Return all fields from the products
	const items = paginatedProducts.map(product => ({ ...product }));

	return {
		data: items,
		pagination: {
			total: allProducts.length,
			page,
			pages: Math.ceil(allProducts.length / limit),
		},
	};
};

const createProduct = async product => {
	if (!product.slug) {
		product.slug = await generateUniqueSlug(product.name, Product);
	}
	return await Product.create(product);
};

const updateProduct = async (id, data) => {
	const product = await Product.findById(id);
	if (!product) {
		throw new Error('Product not found');
	}
	
	// Update the product with new data
	Object.assign(product, data);
	return await product.save();
};

const deleteProduct = async id => {
	const product = await Product.findById(id);
	if (!product) {
		throw new Error('Product not found');
	}
	
	return await product.remove();
};

module.exports = {
	getAll,
	createProduct,
	updateProduct,
	deleteProduct,
	getProductById,
	getProductsByCategoryId,
	getProductsBySubCategoryId,
	getProductsBySubSubCategoryId,
	getProductsBySellerId,
	getProductsByPlatform,
	getProductsByTargetAudience,
	getProductsByLanguage,
	getProductsByStatus,
};
