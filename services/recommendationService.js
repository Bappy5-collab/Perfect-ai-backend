const UserBehavior = require('@models/userBehavior');
const UserRecommendations = require('@models/userRecommendations');
const Product = require('@models/products');
const Category = require('@models/categories');
const Article = require('@models/articles');

class RecommendationService {
	/**
	 * Generate product recommendations for a user using collaborative filtering
	 */
	static async generateProductRecommendations(userId, limit = 10) {
		try {
			// Get user's behavior history
			const userBehaviors = await UserBehavior.findByUserId(userId, 1000);
			
			if (userBehaviors.length === 0) {
				// If no user behavior, return popular products
				return await this.getPopularProducts(limit);
			}
			
			// Get user's viewed products and categories
			const viewedProducts = new Set();
			const viewedCategories = new Set();
			const likedProducts = new Set();
			
			userBehaviors.forEach(behavior => {
				if (behavior.entityType === 'product') {
					if (behavior.eventType === 'view') {
						viewedProducts.add(behavior.entityId);
					} else if (behavior.eventType === 'like') {
						likedProducts.add(behavior.entityId);
					}
				} else if (behavior.entityType === 'category' && behavior.eventType === 'view') {
					viewedCategories.add(behavior.entityId);
				}
			});
			
			// Get all products to find similar ones
			const allProducts = await Product.findAll();
			
			// Calculate similarity scores
			const recommendations = [];
			
			for (const product of allProducts) {
				// Skip if user already viewed this product
				if (viewedProducts.has(product.id)) continue;
				
				let score = 0;
				
				// Category similarity (higher weight)
				if (viewedCategories.has(product.categoryId)) {
					score += 0.4;
				}
				if (viewedCategories.has(product.subCategoryId)) {
					score += 0.3;
				}
				if (viewedCategories.has(product.subsubCategoryId)) {
					score += 0.2;
				}
				
				// Platform similarity
				if (product.platforms && Array.isArray(product.platforms)) {
					const userPlatforms = this.getUserPlatforms(userBehaviors);
					const platformOverlap = this.calculateOverlap(product.platforms, userPlatforms);
					score += platformOverlap * 0.1;
				}
				
				// Target audience similarity
				if (product.targetAudience && Array.isArray(product.targetAudience)) {
					const userAudiences = this.getUserAudiences(userBehaviors);
					const audienceOverlap = this.calculateOverlap(product.targetAudience, userAudiences);
					score += audienceOverlap * 0.1;
				}
				
				// Language similarity
				if (product.supportedLanguages && Array.isArray(product.supportedLanguages)) {
					const userLanguages = this.getUserLanguages(userBehaviors);
					const languageOverlap = this.calculateOverlap(product.supportedLanguages, userLanguages);
					score += languageOverlap * 0.05;
				}
				
				// Boost score for products in liked categories
				if (likedProducts.size > 0) {
					const likedProductCategories = await this.getLikedProductCategories(likedProducts);
					if (likedProductCategories.includes(product.categoryId)) {
						score += 0.2;
					}
				}
				
				if (score > 0) {
					recommendations.push({
						entityId: product.id,
						score: Math.min(score, 1), // Cap at 1
						reason: this.getRecommendationReason(score, product, viewedCategories)
					});
				}
			}
			
			// Sort by score and return top recommendations
			const topRecommendations = recommendations
				.sort((a, b) => b.score - a.score)
				.slice(0, limit);
			
			// Save recommendations
			await UserRecommendations.updateRecommendations(
				userId, 
				'products', 
				topRecommendations, 
				'collaborative_filtering'
			);
			
			return topRecommendations;
			
		} catch (error) {
			console.error('Error generating product recommendations:', error);
			// Fallback to popular products
			return await this.getPopularProducts(limit);
		}
	}
	
	/**
	 * Generate category recommendations for a user
	 */
	static async generateCategoryRecommendations(userId, limit = 5) {
		try {
			const userBehaviors = await UserBehavior.findByUserId(userId, 1000);
			
			if (userBehaviors.length === 0) {
				return await this.getPopularCategories(limit);
			}
			
			// Get user's viewed categories
			const viewedCategories = new Set();
			userBehaviors
				.filter(behavior => behavior.entityType === 'category' && behavior.eventType === 'view')
				.forEach(behavior => viewedCategories.add(behavior.entityId));
			
			// Get all categories
			const allCategories = await Category.findAll();
			
			const recommendations = [];
			
			for (const category of allCategories) {
				if (viewedCategories.has(category.id)) continue;
				
				let score = 0;
				
				// Level-based scoring (subcategories get higher scores)
				if (category.level === 2) score += 0.3; // Subcategory
				if (category.level === 3) score += 0.2; // Sub-subcategory
				
				// Check if user viewed related categories
				const relatedCategories = this.getRelatedCategories(category, allCategories);
				const relatedViewed = relatedCategories.filter(catId => viewedCategories.has(catId));
				score += (relatedViewed.length / relatedCategories.length) * 0.5;
				
				if (score > 0) {
					recommendations.push({
						entityId: category.id,
						score: Math.min(score, 1),
						reason: `Based on your interest in related categories`
					});
				}
			}
			
			const topRecommendations = recommendations
				.sort((a, b) => b.score - a.score)
				.slice(0, limit);
			
			await UserRecommendations.updateRecommendations(
				userId, 
				'categories', 
				topRecommendations, 
				'collaborative_filtering'
			);
			
			return topRecommendations;
			
		} catch (error) {
			console.error('Error generating category recommendations:', error);
			return await this.getPopularCategories(limit);
		}
	}
	
	/**
	 * Get personalized recommendations for a user
	 */
	static async getPersonalizedRecommendations(userId, type = 'products', limit = 10) {
		try {
			// Check for existing active recommendations
			const existingRecs = await UserRecommendations.getActiveRecommendations(userId, type);
			
			if (existingRecs.length > 0) {
				return await UserRecommendations.getTopRecommendations(userId, type, limit);
			}
			
			// Generate new recommendations
			if (type === 'products') {
				return await this.generateProductRecommendations(userId, limit);
			} else if (type === 'categories') {
				return await this.generateCategoryRecommendations(userId, limit);
			}
			
			return [];
			
		} catch (error) {
			console.error('Error getting personalized recommendations:', error);
			return [];
		}
	}
	
	/**
	 * Get popular products across all users
	 */
	static async getPopularProducts(limit = 10) {
		const popular = await UserBehavior.getPopularEntities('product', limit);
		return popular.map(item => ({
			entityId: item.entityId,
			score: Math.min(item.count / 100, 1), // Normalize score
			reason: 'Popular among users'
		}));
	}
	
	/**
	 * Get popular categories across all users
	 */
	static async getPopularCategories(limit = 5) {
		const popular = await UserBehavior.getPopularEntities('category', limit);
		return popular.map(item => ({
			entityId: item.entityId,
			score: Math.min(item.count / 50, 1), // Normalize score
			reason: 'Popular among users'
		}));
	}
	
	/**
	 * Get user's preferred platforms from behavior
	 */
	static getUserPlatforms(userBehaviors) {
		const platforms = new Set();
		userBehaviors
			.filter(behavior => behavior.entityType === 'product' && behavior.metadata.platforms)
			.forEach(behavior => {
				if (Array.isArray(behavior.metadata.platforms)) {
					behavior.metadata.platforms.forEach(platform => platforms.add(platform));
				}
			});
		return Array.from(platforms);
	}
	
	/**
	 * Get user's preferred target audiences from behavior
	 */
	static getUserAudiences(userBehaviors) {
		const audiences = new Set();
		userBehaviors
			.filter(behavior => behavior.entityType === 'product' && behavior.metadata.targetAudience)
			.forEach(behavior => {
				if (Array.isArray(behavior.metadata.targetAudience)) {
					behavior.metadata.targetAudience.forEach(audience => audiences.add(audience));
				}
			});
		return Array.from(audiences);
	}
	
	/**
	 * Get user's preferred languages from behavior
	 */
	static getUserLanguages(userBehaviors) {
		const languages = new Set();
		userBehaviors
			.filter(behavior => behavior.entityType === 'product' && behavior.metadata.supportedLanguages)
			.forEach(behavior => {
				if (Array.isArray(behavior.metadata.supportedLanguages)) {
					behavior.metadata.supportedLanguages.forEach(lang => languages.add(lang));
				}
			});
		return Array.from(languages);
	}
	
	/**
	 * Calculate overlap between two arrays
	 */
	static calculateOverlap(arr1, arr2) {
		if (!arr1 || !arr2 || arr1.length === 0 || arr2.length === 0) return 0;
		const set1 = new Set(arr1);
		const set2 = new Set(arr2);
		const intersection = new Set([...set1].filter(x => set2.has(x)));
		return intersection.size / Math.max(set1.size, set2.size);
	}
	
	/**
	 * Get related categories (same level, same parent, etc.)
	 */
	static getRelatedCategories(category, allCategories) {
		const related = [];
		
		// Same level categories
		allCategories
			.filter(cat => cat.level === category.level && cat.id !== category.id)
			.forEach(cat => related.push(cat.id));
		
		// Parent category's other children
		if (category.parentId) {
			allCategories
				.filter(cat => cat.parentId === category.parentId && cat.id !== category.id)
				.forEach(cat => related.push(cat.id));
		}
		
		return related;
	}
	
	/**
	 * Get categories of liked products
	 */
	static async getLikedProductCategories(likedProductIds) {
		const categories = new Set();
		
		for (const productId of likedProductIds) {
			try {
				const product = await Product.findById(productId);
				if (product) {
					if (product.categoryId) categories.add(product.categoryId);
					if (product.subCategoryId) categories.add(product.subCategoryId);
					if (product.subsubCategoryId) categories.add(product.subsubCategoryId);
				}
			} catch (error) {
				console.error(`Error getting product ${productId}:`, error);
			}
		}
		
		return Array.from(categories);
	}
	
	/**
	 * Get recommendation reason for display
	 */
	static getRecommendationReason(score, product, viewedCategories) {
		if (viewedCategories.has(product.categoryId)) {
			return 'Based on your interest in this category';
		}
		if (viewedCategories.has(product.subCategoryId)) {
			return 'Based on your interest in this subcategory';
		}
		if (score > 0.5) {
			return 'Highly recommended for you';
		}
		return 'Recommended based on your preferences';
	}
	
	/**
	 * Track user behavior and update recommendations
	 */
	static async trackBehavior(behaviorData) {
		try {
			// Create behavior record
			const behavior = await UserBehavior.create(behaviorData);
			
			// If it's a significant interaction, update recommendations
			if (['view', 'like', 'click'].includes(behaviorData.eventType)) {
				// Regenerate recommendations in background (don't await)
				setTimeout(async () => {
					try {
						await this.generateProductRecommendations(behaviorData.userId, 10);
						await this.generateCategoryRecommendations(behaviorData.userId, 5);
					} catch (error) {
						console.error('Error updating recommendations:', error);
					}
				}, 1000);
			}
			
			return behavior;
		} catch (error) {
			console.error('Error tracking behavior:', error);
			throw error;
		}
	}
}

module.exports = RecommendationService;

