const { sendResponseMsg } = require('@utils/common');
const RecommendationService = require('@services/recommendationService');
const Product = require('@models/products');
const Category = require('@models/categories');
const Article = require('@models/articles');

class RecommendationController {
	/**
	 * Get personalized product recommendations
	 * GET /api/recommendations/products/:userId
	 */
	async getProductRecommendations(req, res) {
		try {
			const { userId } = req.params;
			const { limit = 10, includeDetails = false } = req.query;

			if (!userId) {
				return sendResponseMsg(res, 'User ID is required', false, 400);
			}

			const recommendations = await RecommendationService.getPersonalizedRecommendations(
				userId, 
				'products', 
				parseInt(limit)
			);

			let detailedRecommendations = recommendations;

			// If requested, include full product details
			if (includeDetails === 'true') {
				detailedRecommendations = await Promise.all(
					recommendations.map(async (rec) => {
						try {
							const product = await Product.findById(rec.entityId);
							return {
								...rec,
								product: product ? {
									id: product.id,
									name: product.name,
									description: product.description,
									slug: product.slug,
									image: product.image,
									categoryId: product.categoryId,
									subCategoryId: product.subCategoryId,
									platforms: product.platforms,
									targetAudience: product.targetAudience,
									pricePlans: product.pricePlans
								} : null
							};
						} catch (error) {
							console.error(`Error getting product ${rec.entityId}:`, error);
							return { ...rec, product: null };
						}
					})
				);
			}

			return sendResponseMsg(res, 'Product recommendations retrieved successfully', true, 200, {
				recommendations: detailedRecommendations,
				count: recommendations.length,
				userId
			});

		} catch (error) {
			console.error('Error getting product recommendations:', error);
			return sendResponseMsg(res, 'Failed to get product recommendations', false, 500);
		}
	}

	/**
	 * Get personalized category recommendations
	 * GET /api/recommendations/categories/:userId
	 */
	async getCategoryRecommendations(req, res) {
		try {
			const { userId } = req.params;
			const { limit = 5, includeDetails = false } = req.query;

			if (!userId) {
				return sendResponseMsg(res, 'User ID is required', false, 400);
			}

			const recommendations = await RecommendationService.getPersonalizedRecommendations(
				userId, 
				'categories', 
				parseInt(limit)
			);

			let detailedRecommendations = recommendations;

			// If requested, include full category details
			if (includeDetails === 'true') {
				detailedRecommendations = await Promise.all(
					recommendations.map(async (rec) => {
						try {
							const category = await Category.findById(rec.entityId);
							return {
								...rec,
								category: category ? {
									id: category.id,
									name: category.name,
									slug: category.slug,
									description: category.description,
									level: category.level,
									parentId: category.parentId,
									path: category.path
								} : null
							};
						} catch (error) {
							console.error(`Error getting category ${rec.entityId}:`, error);
							return { ...rec, category: null };
						}
					})
				);
			}

			return sendResponseMsg(res, 'Category recommendations retrieved successfully', true, 200, {
				recommendations: detailedRecommendations,
				count: recommendations.length,
				userId
			});

		} catch (error) {
			console.error('Error getting category recommendations:', error);
			return sendResponseMsg(res, 'Failed to get category recommendations', false, 500);
		}
	}

	/**
	 * Get all personalized recommendations for a user
	 * GET /api/recommendations/:userId
	 */
	async getAllRecommendations(req, res) {
		try {
			const { userId } = req.params;
			const { productLimit = 10, categoryLimit = 5, includeDetails = false } = req.query;

			if (!userId) {
				return sendResponseMsg(res, 'User ID is required', false, 400);
			}

			const [productRecs, categoryRecs] = await Promise.all([
				RecommendationService.getPersonalizedRecommendations(userId, 'products', parseInt(productLimit)),
				RecommendationService.getPersonalizedRecommendations(userId, 'categories', parseInt(categoryLimit))
			]);

			let detailedProductRecs = productRecs;
			let detailedCategoryRecs = categoryRecs;

			// If requested, include full details
			if (includeDetails === 'true') {
				// Get product details
				detailedProductRecs = await Promise.all(
					productRecs.map(async (rec) => {
						try {
							const product = await Product.findById(rec.entityId);
							return {
								...rec,
								product: product ? {
									id: product.id,
									name: product.name,
									description: product.description,
									slug: product.slug,
									image: product.image,
									categoryId: product.categoryId,
									subCategoryId: product.subCategoryId,
									platforms: product.platforms,
									targetAudience: product.targetAudience,
									pricePlans: product.pricePlans
								} : null
							};
						} catch (error) {
							console.error(`Error getting product ${rec.entityId}:`, error);
							return { ...rec, product: null };
						}
					})
				);

				// Get category details
				detailedCategoryRecs = await Promise.all(
					categoryRecs.map(async (rec) => {
						try {
							const category = await Category.findById(rec.entityId);
							return {
								...rec,
								category: category ? {
									id: category.id,
									name: category.name,
									slug: category.slug,
									description: category.description,
									level: category.level,
									parentId: category.parentId,
									path: category.path
								} : null
							};
						} catch (error) {
							console.error(`Error getting category ${rec.entityId}:`, error);
							return { ...rec, category: null };
						}
					})
				);
			}

			return sendResponseMsg(res, 'All recommendations retrieved successfully', true, 200, {
				products: {
					recommendations: detailedProductRecs,
					count: productRecs.length
				},
				categories: {
					recommendations: detailedCategoryRecs,
					count: categoryRecs.length
				},
				userId
			});

		} catch (error) {
			console.error('Error getting all recommendations:', error);
			return sendResponseMsg(res, 'Failed to get recommendations', false, 500);
		}
	}

	/**
	 * Get popular products (fallback when no user data)
	 * GET /api/recommendations/popular/products
	 */
	async getPopularProducts(req, res) {
		try {
			const { limit = 10, includeDetails = false } = req.query;

			const recommendations = await RecommendationService.getPopularProducts(parseInt(limit));

			let detailedRecommendations = recommendations;

			// If requested, include full product details
			if (includeDetails === 'true') {
				detailedRecommendations = await Promise.all(
					recommendations.map(async (rec) => {
						try {
							const product = await Product.findById(rec.entityId);
							return {
								...rec,
								product: product ? {
									id: product.id,
									name: product.name,
									description: product.description,
									slug: product.slug,
									image: product.image,
									categoryId: product.categoryId,
									subCategoryId: product.subCategoryId,
									platforms: product.platforms,
									targetAudience: product.targetAudience,
									pricePlans: product.pricePlans
								} : null
							};
						} catch (error) {
							console.error(`Error getting product ${rec.entityId}:`, error);
							return { ...rec, product: null };
						}
					})
				);
			}

			return sendResponseMsg(res, 'Popular products retrieved successfully', true, 200, {
				recommendations: detailedRecommendations,
				count: recommendations.length
			});

		} catch (error) {
			console.error('Error getting popular products:', error);
			return sendResponseMsg(res, 'Failed to get popular products', false, 500);
		}
	}

	/**
	 * Get popular categories (fallback when no user data)
	 * GET /api/recommendations/popular/categories
	 */
	async getPopularCategories(req, res) {
		try {
			const { limit = 5, includeDetails = false } = req.query;

			const recommendations = await RecommendationService.getPopularCategories(parseInt(limit));

			let detailedRecommendations = recommendations;

			// If requested, include full category details
			if (includeDetails === 'true') {
				detailedRecommendations = await Promise.all(
					recommendations.map(async (rec) => {
						try {
							const category = await Category.findById(rec.entityId);
							return {
								...rec,
								category: category ? {
									id: category.id,
									name: category.name,
									slug: category.slug,
									description: category.description,
									level: category.level,
									parentId: category.parentId,
									path: category.path
								} : null
							};
						} catch (error) {
							console.error(`Error getting category ${rec.entityId}:`, error);
							return { ...rec, category: null };
						}
					})
				);
			}

			return sendResponseMsg(res, 'Popular categories retrieved successfully', true, 200, {
				recommendations: detailedRecommendations,
				count: recommendations.length
			});

		} catch (error) {
			console.error('Error getting popular categories:', error);
			return sendResponseMsg(res, 'Failed to get popular categories', false, 500);
		}
	}

	/**
	 * Force regenerate recommendations for a user
	 * POST /api/recommendations/regenerate/:userId
	 */
	async regenerateRecommendations(req, res) {
		try {
			const { userId } = req.params;
			const { types = ['products', 'categories'] } = req.body;

			if (!userId) {
				return sendResponseMsg(res, 'User ID is required', false, 400);
			}

			const results = {};

			// Regenerate each requested type
			for (const type of types) {
				if (type === 'products') {
					results.products = await RecommendationService.generateProductRecommendations(userId, 10);
				} else if (type === 'categories') {
					results.categories = await RecommendationService.generateCategoryRecommendations(userId, 5);
				}
			}

			return sendResponseMsg(res, 'Recommendations regenerated successfully', true, 200, {
				results,
				userId,
				regeneratedTypes: types
			});

		} catch (error) {
			console.error('Error regenerating recommendations:', error);
			return sendResponseMsg(res, 'Failed to regenerate recommendations', false, 500);
		}
	}

	/**
	 * Get recommendation analytics
	 * GET /api/recommendations/analytics
	 */
	async getRecommendationAnalytics(req, res) {
		try {
			const { days = 7 } = req.query;

			// This would typically involve more complex analytics
			// For now, return basic stats
			const analytics = {
				totalRecommendationsGenerated: 0, // Would need to track this
				activeUsers: 0, // Would need to track this
				popularCategories: await RecommendationService.getPopularCategories(5),
				popularProducts: await RecommendationService.getPopularProducts(5),
				period: `${days} days`
			};

			return sendResponseMsg(res, 'Analytics retrieved successfully', true, 200, analytics);

		} catch (error) {
			console.error('Error getting analytics:', error);
			return sendResponseMsg(res, 'Failed to get analytics', false, 500);
		}
	}
}

module.exports = new RecommendationController();

