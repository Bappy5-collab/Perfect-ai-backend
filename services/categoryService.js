const Category = require('@models/categories');
const Article = require('@models/articles');
const Product = require('@models/products');
const { generateUniqueSlug } = require('@utils/common');
const { scanItems } = require('@utils/dynamodb');
const { TABLES } = require('@config/dynamodb');

const createCategory = async data => {
	if (!data.slug) {
		data.slug = await generateUniqueSlug(data.name, Category);
	}
	else {
	    data.slug = await generateUniqueSlug(data.slug , Category);
	}
	return await Category.create(data);
};

const getCategoryById = async (id, useLean = true) => {
	const category = await Category.findById(id);
	return useLean ? category : category;
};

/**
 * Paginated category listing
 */
const getTopCategories = async (page = 1, limit = 10) => {
	const skip = (page - 1) * limit;
	
	// Get all categories and filter by level 1
	const allCategories = await scanItems(TABLES.CATEGORIES);
	const level1Categories = allCategories.filter(cat => cat.level === 1);
	
	// Apply pagination
	const paginatedCategories = level1Categories.slice(skip, skip + limit);
	
	// Get counts for each category
	const itemsWithSubCount = await Promise.all(
		paginatedCategories.map(async item => {
			// Direct subcategory count for this category
			const subcategories = await Category.findByParentId(item.id);
			const subcategoryCount = subcategories.length;

			// Direct product count for this category
			const directProducts = await Product.findByCategoryId(item.id);
			const directCount = directProducts.length;

			let totalSubProducts = 0;

			// If level 1, count products in its subcategories too
			const subcategoryIds = subcategories.map(sub => sub.id);
			for (const subId of subcategoryIds) {
				const subProducts = await Product.findByCategoryId(subId);
				totalSubProducts += subProducts.length;
			}

			return {
				id: item.id,
				name: item.name,
				subTitle: item.subTitle,
				description: item.description,
				image: item.image,
				color: item.color,
				status: item.status,
				order: item.order,
				metaTitle: item.metaTitle,
				metaDescription: item.metaDescription,
				parentId: item.parentId,
				level: item.level,
				isEnabled: item.isEnabled,
				createdAt: item.createdAt,
				updatedAt: item.updatedAt,
				subcategoryCount,
				productCount: directCount + totalSubProducts,
			};
		})
	);

	return {
		data: itemsWithSubCount,
		pagination: {
			total: level1Categories.length,
			page,
			pages: Math.ceil(level1Categories.length / limit),
		},
	};
};

const getAllEnabledCategories = async (filter = {}, options = {}) => {
	const allCategories = await scanItems(TABLES.CATEGORIES);
	return allCategories
		.filter(cat => cat.isEnabled === true)
		.map(cat => new Category(cat));
};

const updateCategory = async (id, data) => {
	const category = await Category.findById(id);
	if (!category) throw new Error('Category not found');

	Object.assign(category, data);
	return await category.save();
};

const deleteCategory = async id => {
	const category = await Category.findById(id);
	if (!category) throw new Error('Category not found');
	
	return await category.remove();
};

const getCategoriesByParentId = async parentId => {
	return await Category.findByParentId(parentId);
};

const searchCategories = async query => {
	const allCategories = await scanItems(TABLES.CATEGORIES);
	return allCategories
		.filter(cat => 
			cat.name?.toLowerCase().includes(query.toLowerCase()) ||
			cat.description?.toLowerCase().includes(query.toLowerCase())
		)
		.map(cat => new Category(cat));
};

const getCategoryTree = async (rootId = null) => {
	const allCategories = await scanItems(TABLES.CATEGORIES);
	if (rootId) {
		return allCategories
			.filter(cat => cat.parentId === rootId)
			.map(cat => new Category(cat));
	} else {
		return allCategories
			.filter(cat => cat.level === 1)
			.map(cat => new Category(cat));
	}
};




const listAllSubcategories = async (page = 1, limit = 10) => {
	const skip = (page - 1) * limit;
	
	// Get all categories and filter by level 2
	const allCategories = await scanItems(TABLES.CATEGORIES);
	const level2Categories = allCategories.filter(cat => cat.level === 2);
	
	// Apply pagination
	const paginatedCategories = level2Categories.slice(skip, skip + limit);
	
	// Get parent category names and product counts
	const transformedItems = await Promise.all(
		paginatedCategories.map(async item => {
			const parentCategory = item.parentId ? await Category.findById(item.parentId) : null;
			const products = await Product.findByCategoryId(item.id);
			
			return {
				id: item.id,
				name: item.name,
				image: item.image,
				description: item.description,
				color: item.color,
				status: item.status,
				order: item.order,
				metaTitle: item.metaTitle,
				metaDescription: item.metaDescription,
				isEnabled: item.isEnabled,
				createdAt: item.createdAt,
				parentCategory: parentCategory ? parentCategory.name : null,
				productCount: products.length,
			};
		})
	);

	return {
		data: transformedItems,
		pagination: {
			total: level2Categories.length,
			page,
			pages: Math.ceil(level2Categories.length / limit),
		},
	};
};

const getSubcategory = async categoryID => {
	const category = await Category.findById(categoryID);
	if (!category) return null;
	
	const parentCategory = category.parentId ? await Category.findById(category.parentId) : null;
	
	return {
		id: category.id,
		name: category.name,
		subTitle: category.subTitle,
		description: category.description,
		image: category.image,
		color: category.color,
		status: category.status,
		order: category.order,
		metaTitle: category.metaTitle,
		metaDescription: category.metaDescription,
		isEnabled: category.isEnabled,
		createdAt: category.createdAt,
		updatedAt: category.updatedAt,
		parentId: parentCategory ? {
			id: parentCategory.id,
			name: parentCategory.name
		} : null,
	};
};

const listAllCategoriesForList = async ({ level, parentId }) => {
	const allCategories = await scanItems(TABLES.CATEGORIES);
	return allCategories
		.filter(cat => 
			(level === undefined || cat.level === level) &&
			(parentId === undefined || cat.parentId === parentId)
		)
		.map(cat => ({
			id: cat.id,
			name: cat.name
		}));
};

const getCategoryDetails = async categoryID => {
	const category = await Category.findById(categoryID);
	if (!category) return null;
	
	return {
		id: category.id,
		name: category.name,
		subTitle: category.subTitle,
		slug: category.slug,
		description: category.description,
		image: category.image,
		color: category.color,
		status: category.status,
		order: category.order,
		metaTitle: category.metaTitle,
		metaDescription: category.metaDescription,
		parentId: category.parentId,
		isEnabled: category.isEnabled,
		createdAt: category.createdAt,
		updatedAt: category.updatedAt,
	};
};

const getCategoryBySlug = async slug => {
	return await Category.findOne({ slug });
};

// const getCategoryTreeRecursive = async () => {
// 	const allCategories = await scanItems(TABLES.CATEGORIES);
	
// 	// Build a map for quick lookup
// 	const categoryMap = new Map();
// 	allCategories.forEach(cat => {
// 		categoryMap.set(cat.id, {
// 			...cat,
// 			children: []
// 		});
// 	});
	
// 	// Build the tree structure
// 	const rootCategories = [];
	
// 	allCategories.forEach(category => {
// 		const categoryNode = categoryMap.get(category.id);
		
// 		if (category.parentId) {
// 			// This is a child category
// 			const parent = categoryMap.get(category.parentId);
// 			if (parent) {
// 				parent.children.push(categoryNode);
// 			}
// 		} else {
// 			// This is a root category (level 1)
// 			rootCategories.push(categoryNode);
// 		}
// 	});
	
// 	// Sort children by name
// 	const sortCategories = (categories) => {
// 		categories.sort((a, b) => a.name.localeCompare(b.name));
// 		categories.forEach(cat => {
// 			if (cat.children && cat.children.length > 0) {
// 				sortCategories(cat.children);
// 			}
// 		});
// 	};
	
// 	sortCategories(rootCategories);
	
// 	return rootCategories;
// };

const getCategoryTreeRecursive = async () => {
	const allCategories = await scanItems(TABLES.CATEGORIES);
	
	// Sort categories by name
	allCategories.sort((a, b) => a.name.localeCompare(b.name));
	
	console.log('Total categories found:', allCategories.length);
	
	return allCategories;
};
  

module.exports = {
	createCategory,
	updateCategory,
	getSubcategory,
	deleteCategory,
	getCategoryById,
	getCategoryTree,
	getCategoryTreeRecursive,
	getTopCategories,
	searchCategories,
	getCategoryBySlug,
	getCategoryDetails,
	listAllSubcategories,
	getAllEnabledCategories,
	getCategoriesByParentId,
	listAllCategoriesForList,
};
