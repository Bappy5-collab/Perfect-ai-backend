const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, updateItem, deleteItem, queryByField, scanItems } = require('@utils/dynamodb');

// User Recommendations model for DynamoDB
class UserRecommendations {
	constructor(data = {}) {
		// Assign all data properties to allow dynamic fields
		Object.assign(this, data);
		
		// Set defaults for required fields
		this.userId = data.userId;
		this.recommendationType = data.recommendationType; // 'products', 'categories', 'articles'
		this.recommendations = data.recommendations || []; // Array of recommended entity IDs with scores
		this.algorithm = data.algorithm || 'collaborative_filtering'; // Algorithm used
		this.confidence = data.confidence || 0; // Overall confidence score
		this.generatedAt = data.generatedAt || new Date().toISOString();
		this.expiresAt = data.expiresAt || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 hours
		this.metadata = data.metadata || {}; // Additional algorithm-specific data
	}
	
	// Create new recommendations
	static async create(recommendationData) {
		const recommendations = await createItem(TABLES.USER_RECOMMENDATIONS, recommendationData);
		return new UserRecommendations(recommendations);
	}
	
	// Get recommendations by user ID
	static async findByUserId(userId, recommendationType = null) {
		try {
			const recommendations = await queryByField(TABLES.USER_RECOMMENDATIONS, 'user-index', 'userId', userId);
			const filtered = recommendationType 
				? recommendations.filter(rec => rec.recommendationType === recommendationType)
				: recommendations;
			return filtered.map(rec => new UserRecommendations(rec));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const allRecommendations = await scanItems(TABLES.USER_RECOMMENDATIONS);
				const filtered = allRecommendations
					.filter(rec => rec.userId === userId && (!recommendationType || rec.recommendationType === recommendationType));
				return filtered.map(rec => new UserRecommendations(rec));
			}
			throw error;
		}
	}
	
	// Get active recommendations (not expired)
	static async getActiveRecommendations(userId, recommendationType = null) {
		const recommendations = await this.findByUserId(userId, recommendationType);
		const now = new Date().toISOString();
		
		return recommendations.filter(rec => rec.expiresAt > now);
	}
	
	// Update recommendations
	static async updateRecommendations(userId, recommendationType, newRecommendations, algorithm = 'collaborative_filtering') {
		const existing = await this.findByUserId(userId, recommendationType);
		
		if (existing.length > 0) {
			// Update existing
			const existingRec = existing[0];
			existingRec.recommendations = newRecommendations;
			existingRec.generatedAt = new Date().toISOString();
			existingRec.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
			existingRec.algorithm = algorithm;
			
			return await updateItem(TABLES.USER_RECOMMENDATIONS, existingRec.id, existingRec);
		} else {
			// Create new
			return await this.create({
				userId,
				recommendationType,
				recommendations: newRecommendations,
				algorithm,
				confidence: this.calculateConfidence(newRecommendations)
			});
		}
	}
	
	// Calculate confidence score based on recommendation scores
	static calculateConfidence(recommendations) {
		if (!recommendations || recommendations.length === 0) return 0;
		
		const scores = recommendations.map(rec => rec.score || 0);
		const avgScore = scores.reduce((sum, score) => sum + score, 0) / scores.length;
		const maxScore = Math.max(...scores);
		
		// Normalize confidence between 0 and 1
		return Math.min(avgScore / maxScore, 1);
	}
	
	// Get top recommendations for a user
	static async getTopRecommendations(userId, recommendationType, limit = 10) {
		const activeRecs = await this.getActiveRecommendations(userId, recommendationType);
		
		if (activeRecs.length === 0) return [];
		
		const latestRec = activeRecs.sort((a, b) => new Date(b.generatedAt) - new Date(a.generatedAt))[0];
		
		return latestRec.recommendations
			.sort((a, b) => (b.score || 0) - (a.score || 0))
			.slice(0, limit);
	}
	
	// Clean up expired recommendations
	static async cleanupExpired() {
		const allRecommendations = await scanItems(TABLES.USER_RECOMMENDATIONS);
		const now = new Date().toISOString();
		const expired = allRecommendations.filter(rec => rec.expiresAt <= now);
		
		// Delete expired recommendations
		for (const rec of expired) {
			await deleteItem(TABLES.USER_RECOMMENDATIONS, rec.id);
		}
		
		return expired.length;
	}
}

module.exports = UserRecommendations;

