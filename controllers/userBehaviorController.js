const { sendResponseMsg } = require('@utils/common');
const UserBehavior = require('@models/userBehavior');
const RecommendationService = require('@services/recommendationService');

class UserBehaviorController {
	/**
	 * Track user behavior
	 * POST /api/user-behavior/track
	 */
	async trackBehavior(req, res) {
		try {
			const {
				userId,
				sessionId,
				eventType,
				entityType,
				entityId,
				metadata = {},
				ipAddress,
				userAgent,
				referrer,
				pageUrl,
				duration,
				value
			} = req.body;

			// Validate required fields
			if (!userId || !eventType || !entityType || !entityId) {
				return sendResponseMsg(res, 'userId, eventType, entityType, and entityId are required', false, 400);
			}

			// Validate event type
			const validEventTypes = ['view', 'click', 'like', 'search', 'purchase', 'share', 'download'];
			if (!validEventTypes.includes(eventType)) {
				return sendResponseMsg(res, 'Invalid event type', false, 400);
			}

			// Validate entity type
			const validEntityTypes = ['product', 'category', 'article', 'page'];
			if (!validEntityTypes.includes(entityType)) {
				return sendResponseMsg(res, 'Invalid entity type', false, 400);
			}

			const behaviorData = {
				userId,
				sessionId: sessionId || req.sessionID || `session_${Date.now()}`,
				eventType,
				entityType,
				entityId,
				metadata,
				ipAddress: ipAddress || req.ip,
				userAgent: userAgent || req.get('User-Agent'),
				referrer: referrer || req.get('Referer'),
				pageUrl: pageUrl || req.get('Referer'),
				duration,
				value,
				timestamp: new Date().toISOString()
			};

			const behavior = await RecommendationService.trackBehavior(behaviorData);

			return sendResponseMsg(res, 'Behavior tracked successfully', true, 200, {
				behaviorId: behavior.id,
				timestamp: behavior.timestamp
			});

		} catch (error) {
			console.error('Error tracking behavior:', error);
			return sendResponseMsg(res, 'Failed to track behavior', false, 500);
		}
	}

	/**
	 * Get user's behavior history
	 * GET /api/user-behavior/history/:userId
	 */
	async getUserBehaviorHistory(req, res) {
		try {
			const { userId } = req.params;
			const { limit = 50, hours = 24 } = req.query;

			if (!userId) {
				return sendResponseMsg(res, 'User ID is required', false, 400);
			}

			const behaviors = await UserBehavior.getRecentBehaviors(userId, parseInt(hours), parseInt(limit));

			return sendResponseMsg(res, 'Behavior history retrieved successfully', true, 200, {
				behaviors: behaviors.map(behavior => ({
					id: behavior.id,
					eventType: behavior.eventType,
					entityType: behavior.entityType,
					entityId: behavior.entityId,
					timestamp: behavior.timestamp,
					metadata: behavior.metadata,
					duration: behavior.duration
				})),
				count: behaviors.length
			});

		} catch (error) {
			console.error('Error getting behavior history:', error);
			return sendResponseMsg(res, 'Failed to get behavior history', false, 500);
		}
	}

	/**
	 * Get user's top categories
	 * GET /api/user-behavior/top-categories/:userId
	 */
	async getUserTopCategories(req, res) {
		try {
			const { userId } = req.params;
			const { limit = 10 } = req.query;

			if (!userId) {
				return sendResponseMsg(res, 'User ID is required', false, 400);
			}

			const topCategories = await UserBehavior.getUserTopCategories(userId, parseInt(limit));

			return sendResponseMsg(res, 'Top categories retrieved successfully', true, 200, {
				categories: topCategories
			});

		} catch (error) {
			console.error('Error getting top categories:', error);
			return sendResponseMsg(res, 'Failed to get top categories', false, 500);
		}
	}

	/**
	 * Get user's top products
	 * GET /api/user-behavior/top-products/:userId
	 */
	async getUserTopProducts(req, res) {
		try {
			const { userId } = req.params;
			const { limit = 10 } = req.query;

			if (!userId) {
				return sendResponseMsg(res, 'User ID is required', false, 400);
			}

			const topProducts = await UserBehavior.getUserTopProducts(userId, parseInt(limit));

			return sendResponseMsg(res, 'Top products retrieved successfully', true, 200, {
				products: topProducts
			});

		} catch (error) {
			console.error('Error getting top products:', error);
			return sendResponseMsg(res, 'Failed to get top products', false, 500);
		}
	}

	/**
	 * Get popular entities across all users
	 * GET /api/user-behavior/popular/:entityType
	 */
	async getPopularEntities(req, res) {
		try {
			const { entityType } = req.params;
			const { limit = 20 } = req.query;

			const validEntityTypes = ['product', 'category', 'article'];
			if (!validEntityTypes.includes(entityType)) {
				return sendResponseMsg(res, 'Invalid entity type', false, 400);
			}

			const popular = await UserBehavior.getPopularEntities(entityType, parseInt(limit));

			return sendResponseMsg(res, 'Popular entities retrieved successfully', true, 200, {
				entities: popular
			});

		} catch (error) {
			console.error('Error getting popular entities:', error);
			return sendResponseMsg(res, 'Failed to get popular entities', false, 500);
		}
	}

	/**
	 * Track page view (convenience method)
	 * POST /api/user-behavior/page-view
	 */
	async trackPageView(req, res) {
		try {
			const {
				userId,
				pageUrl,
				pageTitle,
				duration,
				sessionId
			} = req.body;

			if (!userId || !pageUrl) {
				return sendResponseMsg(res, 'userId and pageUrl are required', false, 400);
			}

			const behaviorData = {
				userId,
				sessionId: sessionId || req.sessionID || `session_${Date.now()}`,
				eventType: 'view',
				entityType: 'page',
				entityId: `page_${pageUrl}`,
				metadata: {
					pageTitle,
					pageUrl
				},
				ipAddress: req.ip,
				userAgent: req.get('User-Agent'),
				referrer: req.get('Referer'),
				pageUrl,
				duration,
				timestamp: new Date().toISOString()
			};

			const behavior = await RecommendationService.trackBehavior(behaviorData);

			return sendResponseMsg(res, 'Page view tracked successfully', true, 200, {
				behaviorId: behavior.id
			});

		} catch (error) {
			console.error('Error tracking page view:', error);
			return sendResponseMsg(res, 'Failed to track page view', false, 500);
		}
	}

	/**
	 * Track product interaction (convenience method)
	 * POST /api/user-behavior/product-interaction
	 */
	async trackProductInteraction(req, res) {
		try {
			const {
				userId,
				productId,
				eventType,
				metadata = {},
				duration
			} = req.body;

			if (!userId || !productId || !eventType) {
				return sendResponseMsg(res, 'userId, productId, and eventType are required', false, 400);
			}

			const validEventTypes = ['view', 'click', 'like', 'share', 'download'];
			if (!validEventTypes.includes(eventType)) {
				return sendResponseMsg(res, 'Invalid event type', false, 400);
			}

			const behaviorData = {
				userId,
				sessionId: req.sessionID || `session_${Date.now()}`,
				eventType,
				entityType: 'product',
				entityId: productId,
				metadata,
				ipAddress: req.ip,
				userAgent: req.get('User-Agent'),
				referrer: req.get('Referer'),
				pageUrl: req.get('Referer'),
				duration,
				timestamp: new Date().toISOString()
			};

			const behavior = await RecommendationService.trackBehavior(behaviorData);

			return sendResponseMsg(res, 'Product interaction tracked successfully', true, 200, {
				behaviorId: behavior.id
			});

		} catch (error) {
			console.error('Error tracking product interaction:', error);
			return sendResponseMsg(res, 'Failed to track product interaction', false, 500);
		}
	}
}

module.exports = new UserBehaviorController();

