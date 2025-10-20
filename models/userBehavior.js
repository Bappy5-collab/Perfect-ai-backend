const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, updateItem, deleteItem, queryByField, scanItems } = require('@utils/dynamodb');

// User Behavior model for DynamoDB
class UserBehavior {
	constructor(data = {}) {
		// Assign all data properties to allow dynamic fields
		Object.assign(this, data);
		
		// Set defaults for required fields
		this.userId = data.userId;
		this.sessionId = data.sessionId;
		this.eventType = data.eventType; // 'view', 'click', 'like', 'search', 'purchase'
		this.entityType = data.entityType; // 'product', 'category', 'article'
		this.entityId = data.entityId;
		this.timestamp = data.timestamp || new Date().toISOString();
		this.metadata = data.metadata || {}; // Additional data like search query, duration, etc.
		this.ipAddress = data.ipAddress;
		this.userAgent = data.userAgent;
		this.referrer = data.referrer;
		this.pageUrl = data.pageUrl;
		this.duration = data.duration; // Time spent on page/entity
		this.value = data.value; // For purchase events, etc.
	}
	
	// Create a new behavior record
	static async create(behaviorData) {
		const behavior = await createItem(TABLES.USER_BEHAVIOR, behaviorData);
		return new UserBehavior(behavior);
	}
	
	// Get behavior by ID
	static async findById(id) {
		const behavior = await getItemById(TABLES.USER_BEHAVIOR, id);
		return behavior ? new UserBehavior(behavior) : null;
	}
	
	// Get behaviors by user ID
	static async findByUserId(userId, limit = 100) {
		try {
			const behaviors = await queryByField(TABLES.USER_BEHAVIOR, 'user-index', 'userId', userId, limit);
			return behaviors.map(behavior => new UserBehavior(behavior));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const allBehaviors = await scanItems(TABLES.USER_BEHAVIOR);
				const filteredBehaviors = allBehaviors
					.filter(behavior => behavior.userId === userId)
					.slice(0, limit);
				return filteredBehaviors.map(behavior => new UserBehavior(behavior));
			}
			throw error;
		}
	}
	
	// Get behaviors by entity (product/category/article)
	static async findByEntity(entityType, entityId, limit = 100) {
		try {
			const behaviors = await queryByField(TABLES.USER_BEHAVIOR, 'entity-index', 'entityType', entityType, limit);
			const filteredBehaviors = behaviors
				.filter(behavior => behavior.entityId === entityId)
				.slice(0, limit);
			return filteredBehaviors.map(behavior => new UserBehavior(behavior));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const allBehaviors = await scanItems(TABLES.USER_BEHAVIOR);
				const filteredBehaviors = allBehaviors
					.filter(behavior => behavior.entityType === entityType && behavior.entityId === entityId)
					.slice(0, limit);
				return filteredBehaviors.map(behavior => new UserBehavior(behavior));
			}
			throw error;
		}
	}
	
	// Get recent behaviors for a user
	static async getRecentBehaviors(userId, hours = 24, limit = 50) {
		const behaviors = await this.findByUserId(userId, limit * 2); // Get more to filter by time
		const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
		
		return behaviors
			.filter(behavior => behavior.timestamp >= cutoffTime)
			.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
			.slice(0, limit);
	}
	
	// Get user's most viewed categories
	static async getUserTopCategories(userId, limit = 10) {
		const behaviors = await this.findByUserId(userId, 1000);
		const categoryViews = {};
		
		behaviors
			.filter(behavior => behavior.entityType === 'category' && behavior.eventType === 'view')
			.forEach(behavior => {
				const categoryId = behavior.entityId;
				categoryViews[categoryId] = (categoryViews[categoryId] || 0) + 1;
			});
		
		return Object.entries(categoryViews)
			.sort(([,a], [,b]) => b - a)
			.slice(0, limit)
			.map(([categoryId, count]) => ({ categoryId, count }));
	}
	
	// Get user's most viewed products
	static async getUserTopProducts(userId, limit = 10) {
		const behaviors = await this.findByUserId(userId, 1000);
		const productViews = {};
		
		behaviors
			.filter(behavior => behavior.entityType === 'product' && behavior.eventType === 'view')
			.forEach(behavior => {
				const productId = behavior.entityId;
				productViews[productId] = (productViews[productId] || 0) + 1;
			});
		
		return Object.entries(productViews)
			.sort(([,a], [,b]) => b - a)
			.slice(0, limit)
			.map(([productId, count]) => ({ productId, count }));
	}
	
	// Get popular entities (categories/products) across all users
	static async getPopularEntities(entityType, limit = 20) {
		const behaviors = await scanItems(TABLES.USER_BEHAVIOR);
		const entityViews = {};
		
		behaviors
			.filter(behavior => behavior.entityType === entityType && behavior.eventType === 'view')
			.forEach(behavior => {
				const entityId = behavior.entityId;
				entityViews[entityId] = (entityViews[entityId] || 0) + 1;
			});
		
		return Object.entries(entityViews)
			.sort(([,a], [,b]) => b - a)
			.slice(0, limit)
			.map(([entityId, count]) => ({ entityId, count }));
	}
}

module.exports = UserBehavior;

