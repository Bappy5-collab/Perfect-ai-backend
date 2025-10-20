const Article = require('@models/articles');
const { scanItems } = require('@utils/dynamodb');
const { TABLES } = require('@config/dynamodb');

const createArticle = async data => {
	return await Article.create(data);
};

const updateArticle = async (id, data) => {
	const article = await Article.findById(id);
	if (!article) {
		throw new Error('Article not found');
	}
	
	Object.assign(article, data);
	return await article.save();
};

const deleteArticle = async id => {
	const article = await Article.findById(id);
	if (!article) {
		throw new Error('Article not found');
	}
	
	return await article.remove();
};

const getArticleById = async (id, select = null) => {
	const article = await Article.findById(id);
	if (!article) return null;
	
	// For DynamoDB, we'll return the full article and let the controller handle field selection
	return article;
};

const getArticleBySlug = async (slug, select = null) => {
	const article = await Article.findOne({ slug });
	if (!article) return null;
	
	// For DynamoDB, we'll return the full article and let the controller handle field selection
	return article;
};

const incrementArticleView = async (articleId) => {
	try {
		const article = await Article.findById(articleId);
		if (article) {
			article.views = (article.views || 0) + 1;
			await article.save();
			return article.views;
		}
		return 0;
	} catch (error) {
		console.error('Error incrementing article view:', error);
		throw error;
	}
};

const toggleArticleLike = async (articleId) => {
	try {
		const article = await Article.findById(articleId);
		if (article) {
			// Simple toggle: if liked, unlike; if not liked, like
			article.likes = article.likes || 0;
			// For now, just increment likes (you can implement IP-based logic later if needed)
			article.likes += 1;
			await article.save();
			return article.likes;
		}
		return 0;
	} catch (error) {
		console.error('Error toggling article like:', error);
		throw error;
	}
};

const getAll = async ({ status, category, page, limit }) => {
	const skip = (page - 1) * limit;
	
	// Get all articles
	let allArticles = await scanItems(TABLES.ARTICLES);
	
	// Apply filters
	if (status !== 'all') {
		allArticles = allArticles.filter(article => article.status === status);
	}
	
	if (category) {
		allArticles = allArticles.filter(article => article.category === category);
	}
	
	// Sort by createdAt (newest first)
	allArticles.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
	
	// Apply pagination
	const paginatedArticles = allArticles.slice(skip, skip + limit);
	
	// Transform to include only needed fields
	const items = paginatedArticles.map(article => ({
		id: article.id,
		title: article.title,
		description: article.description,
		category: article.category,
		publishDate: article.publishDate,
		status: article.status,
		likes: article.likes || 0,
		views: article.views || 0,
		image: article.image,
	}));

	return {
		data: items,
		pagination: {
			total: allArticles.length,
			page,
			pages: Math.ceil(allArticles.length / limit),
		},
	};
};

const getArticlesIDsByCategoryId = async (category, page = 1, limit = 10) => {
	const articles = await Article.findByCategoryAndStatus(category, 'published');
	return articles.map(article => ({ id: article.id }));
};

module.exports = {
	getAll,
	createArticle,
	updateArticle,
	deleteArticle,
	getArticleById,
	getArticleBySlug,
	getArticlesIDsByCategoryId,
	incrementArticleView,
	toggleArticleLike
};
