const { sendResponse, sendResponseMsg, generateUniqueSlug } = require('@utils/common');
const { categoryService, productService, articleService } = require('@services');
const Category = require('@models/categories');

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

const create = async (req, res, next) => {
	try {
		// Start with all request body data to allow additional fields
		const data = { ...req.body };
		
		// Ensure required fields are present and set defaults
		data.isEnabled = data.isEnabled !== undefined ? data.isEnabled : true;
		
		// Validate required fields exist
		if (!data.name) return sendResponseMsg(res, 'name is required', false, 400);
		if (!data.level) return sendResponseMsg(res, 'level is required', false, 400);

		if (data.level > 1 && !data?.parentId) return sendResponseMsg(res, 'parentId is required', false, 400);

		if (data.level > 1) {
			const parentCategory = await categoryService.getCategoryById(data.parentId);

			if (!parentCategory) {
				return sendResponseMsg(res, 'Parent category not found', false, 404);
			}

			if (parentCategory.level + 1 !== data.level) {
				return sendResponseMsg(res, 'Category level must be +1 level oḟ parent category', false, 400);
			}
		}

		const categoryExists = await categoryService.getCategoryBySlug(data.slug);

		if (categoryExists) {
			return sendResponseMsg(res, 'Category already exists by this slug', false, 400);
		}

		await categoryService.createCategory(data);

		return sendResponseMsg(res, 'Category created successfully', true, 201);
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const update = async (req, res, next) => {
	try {
		const { categoryID } = req.params;

		const categoryExists = await categoryService.getCategoryById(categoryID, false);

		if (!categoryExists) {
			return sendResponseMsg(res, 'Category not found', false, 404);
		}

		const categoryBySlug = await categoryService.getCategoryBySlug(req.body.slug);
		if (categoryBySlug && categoryBySlug.id !== categoryID) {
			return sendResponseMsg(res, 'Category already exists by this slug', false, 400);
		}
		// Include all fields from request body to allow dynamic fields
		const data = { ...req.body };

		if (categoryExists.slug == data.slug) {
			// if slug has not change, just slugify it
			data.slug = await generateUniqueSlug(data.slug, categoryExists, false);
		} else {
			data.slug = await generateUniqueSlug(data.slug, Category);
		}

		await categoryService.updateCategory(categoryID, data);

		return sendResponseMsg(res, 'Category updated successfully');
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const deleteCategory = async (req, res, next) => {
	try {
		const { categoryID } = req.params;
		const { force } = req.query; // Add force parameter to bypass checks

		const categoryExists = await categoryService.getCategoryById(categoryID);

		if (!categoryExists) {
			return sendResponseMsg(res, 'Category not found', false, 404);
		}

		// check if subcategories exist
		const subcategories = await categoryService.getCategoriesByParentId(categoryID);

		if (subcategories.length > 0) {
			if (force === 'true') {
				// Force delete: delete all subcategories first
				console.log(`Force deleting category ${categoryID} with ${subcategories.length} subcategories`);
				
				for (const subcategory of subcategories) {
					// Recursively delete subcategories (this will handle nested subcategories)
					await deleteCategoryRecursive(subcategory.id);
				}
			} else {
				return sendResponseMsg(res, 'Cannot delete category with subcategories. Use ?force=true to delete all subcategories as well.', false, 400);
			}
		}

		// check if products are mapped to this category
		const products = await productService.getProductsByCategoryId(categoryID);

		if (products.length > 0) {
			if (force === 'true') {
				// Force delete: remove category references from products
				console.log(`Force deleting category ${categoryID} with ${products.length} products`);
				
				for (const product of products) {
					// Remove category references instead of setting to null
					await removeProductCategoryReferences(product.id);
				}
			} else {
				return sendResponseMsg(res, 'Cannot delete category with products. Use ?force=true to remove category references from products.', false, 400);
			}
		}

		// check if articles are mapped to this category
		const articlesIDs = await articleService.getArticlesIDsByCategoryId(categoryExists.id);
		
		for (const articleID of articlesIDs) {
			await articleService.updateArticle(articleID.id, {
				category: null,
				status: 'draft',
			});
		}

		await categoryService.deleteCategory(categoryID);

		const message = force === 'true' 
			? `Category and all associated data deleted successfully (${subcategories.length} subcategories, ${products.length} products, ${articlesIDs.length} articles affected)`
			: 'Category deleted successfully';

		return sendResponseMsg(res, message);
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

// Helper function to remove category references from products
const removeProductCategoryReferences = async (productId) => {
	const { docClient } = require('@config/dynamodb');
	const { TABLES } = require('@config/dynamodb');
	const { UpdateCommand } = require('@aws-sdk/lib-dynamodb');
	
	// Use REMOVE to delete the attributes instead of setting to null
	const command = new UpdateCommand({
		TableName: TABLES.PRODUCTS,
		Key: { id: productId },
		UpdateExpression: 'REMOVE categoryId, subCategoryId, subsubCategoryId SET updatedAt = :updatedAt',
		ExpressionAttributeValues: {
			':updatedAt': new Date().toISOString()
		},
		ReturnValues: 'ALL_NEW'
	});
	
	await docClient.send(command);
};

// Helper function to recursively delete subcategories
const deleteCategoryRecursive = async (categoryID) => {
	const subcategories = await categoryService.getCategoriesByParentId(categoryID);
	
	// Delete all subcategories first
	for (const subcategory of subcategories) {
		await deleteCategoryRecursive(subcategory.id);
	}
	
	// Remove category references from products
	const products = await productService.getProductsByCategoryId(categoryID);
	for (const product of products) {
		await removeProductCategoryReferences(product.id);
	}
	
	// Remove category references from articles
	const articlesIDs = await articleService.getArticlesIDsByCategoryId(categoryID);
	for (const articleID of articlesIDs) {
		await articleService.updateArticle(articleID.id, {
			category: null,
			status: 'draft',
		});
	}
	
	// Finally delete the category
	await categoryService.deleteCategory(categoryID);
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
module.exports = {
	create,
	update,
	listTree,
	uploadImage,
	deleteCategory,
	listAllCategoriesForList,
};
