const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, getItemBySlug, updateItem, deleteItem, queryByField } = require('@utils/dynamodb');

// Article model for DynamoDB
class Article {
	constructor(data = {}) {
		// Assign all data properties to allow dynamic fields
		Object.assign(this, data);
		
		// Set defaults for required fields
		this.seoConfig = this.seoConfig || {};
		this.status = this.status || 'draft';
		this.articleType = this.articleType || 'general';
		this.tags = this.tags || [];
		this.likes = this.likes || 0;
		this.views = this.views || 0;
		
		// Ensure required fields exist
		if (!this.title) {
			throw new Error('Article title is required');
		}
	}

	// Create a new article
	static async create(articleData) {
		const article = await createItem(TABLES.ARTICLES, articleData);
		return new Article(article);
	}

	// Find article by ID
	static async findById(id) {
		const article = await getItemById(TABLES.ARTICLES, id);
		return article ? new Article(article) : null;
	}

	// Find article by slug
	static async findOne(conditions) {
		if (conditions.slug) {
			const article = await getItemBySlug(TABLES.ARTICLES, conditions.slug);
			return article ? new Article(article) : null;
		}
		return null;
	}

	// Find articles by status and publish date
	static async findByStatusAndPublishDate(status, publishDate) {
		const articles = await queryByField(TABLES.ARTICLES, 'status-publishDate-index', 'status', status, {
			filterExpression: 'publishDate <= :publishDate',
			expressionAttributeValues: { ':publishDate': publishDate }
		});
		return articles.map(article => new Article(article));
	}

	// Find articles by category and status
	static async findByCategoryAndStatus(category, status) {
		try {
			const articles = await queryByField(TABLES.ARTICLES, 'category-status-index', 'category', category, {
				filterExpression: '#status = :status',
				expressionAttributeValues: { ':status': status },
				expressionAttributeNames: { '#status': 'status' }
			});
			return articles.map(article => new Article(article));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const { scanItems } = require('@utils/dynamodb');
				const allArticles = await scanItems(TABLES.ARTICLES);
				const filteredArticles = allArticles.filter(article => 
					article.category === category && article.status === status
				);
				return filteredArticles.map(article => new Article(article));
			}
			throw error;
		}
	}

	// Find featured articles
	static async findFeatured() {
		const articles = await queryByField(TABLES.ARTICLES, 'featured-index', 'isFeatured', 'true');
		return articles.map(article => new Article(article));
	}

	// Update article
	async save() {
		if (this.id) {
			// Update existing article - include all properties except internal ones
			const updates = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					updates[key] = value;
				}
			}

			const updatedArticle = await updateItem(TABLES.ARTICLES, this.id, updates);
			Object.assign(this, updatedArticle);
			return this;
		} else {
			// Create new article - include all properties except internal ones
			const articleData = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					articleData[key] = value;
				}
			}
			const article = await Article.create(articleData);
			Object.assign(this, article);
			return this;
		}
	}

	// Delete article
	async remove() {
		if (this.id) {
			await deleteItem(TABLES.ARTICLES, this.id);
			return true;
		}
		return false;
	}
}

module.exports = Article;
