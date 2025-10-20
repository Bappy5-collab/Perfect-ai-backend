const { TABLES } = require('@config/dynamodb');
const { createItem, getItemById, getItemBySlug, updateItem, deleteItem, queryByField } = require('@utils/dynamodb');

// Product model for DynamoDB
class Product {
	constructor(data = {}) {
		// Assign all data properties to allow dynamic fields
		Object.assign(this, data);
		
		// Set defaults for required fields
		this.seoConfig = this.seoConfig || {};
		this.supportedLanguages = this.supportedLanguages || [];
		this.platforms = this.platforms || [];
		this.targetAudience = this.targetAudience || [];
		this.pricePlans = this.pricePlans || [];
		this.status = this.status || 'pending';
		
		// AI-generated fields
		this.aiGenerated = this.aiGenerated || false;
		this.aiConfidence = this.aiConfidence || 0;
		this.aiCompleteness = this.aiCompleteness || 0;
		this.aiStatus = this.aiStatus || 'pending'; // pending, auto_approved, needs_review, requires_manual_entry
		this.aiExtractionData = this.aiExtractionData || {};
		this.aiCategorization = this.aiCategorization || {};
		this.aiGeneratedImages = this.aiGeneratedImages || {};
		this.aiMetadata = this.aiMetadata || {};
		
		// Ensure required fields exist
		if (!this.name) {
			throw new Error('Product name is required');
		}
	}

	// Create a new product
	static async create(productData) {
		const product = await createItem(TABLES.PRODUCTS, productData);
		return new Product(product);
	}

	// Find product by ID
	static async findById(id) {
		const product = await getItemById(TABLES.PRODUCTS, id);
		return product ? new Product(product) : null;
	}

	// Find product by slug
	static async findOne(conditions) {
		if (conditions.slug) {
			const product = await getItemBySlug(TABLES.PRODUCTS, conditions.slug);
			return product ? new Product(product) : null;
		}
		return null;
	}

	// Find products by category ID
	static async findByCategoryId(categoryId) {
		try {
			const products = await queryByField(TABLES.PRODUCTS, 'category-index', 'categoryId', categoryId);
			return products.map(prod => new Product(prod));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const { scanItems } = require('@utils/dynamodb');
				const allProducts = await scanItems(TABLES.PRODUCTS);
				const filteredProducts = allProducts.filter(prod => prod.categoryId === categoryId);
				return filteredProducts.map(prod => new Product(prod));
			}
			throw error;
		}
	}

	// Find products by subcategory ID
	static async findBySubCategoryId(subCategoryId) {
		try {
			const products = await queryByField(TABLES.PRODUCTS, 'subcategory-index', 'subCategoryId', subCategoryId);
			return products.map(prod => new Product(prod));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const { scanItems } = require('@utils/dynamodb');
				const allProducts = await scanItems(TABLES.PRODUCTS);
				const filteredProducts = allProducts.filter(prod => prod.subCategoryId === subCategoryId);
				return filteredProducts.map(prod => new Product(prod));
			}
			throw error;
		}
	}

	// Find products by sub-subcategory ID
	static async findBySubSubCategoryId(subsubCategoryId) {
		try {
			const products = await queryByField(TABLES.PRODUCTS, 'subsubcategory-index', 'subsubCategoryId', subsubCategoryId);
			return products.map(prod => new Product(prod));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const { scanItems } = require('@utils/dynamodb');
				const allProducts = await scanItems(TABLES.PRODUCTS);
				const filteredProducts = allProducts.filter(prod => prod.subsubCategoryId === subsubCategoryId);
				return filteredProducts.map(prod => new Product(prod));
			}
			throw error;
		}
	}

	// Find products by seller ID
	static async findBySellerId(sellerId) {
		const products = await queryByField(TABLES.PRODUCTS, 'seller-index', 'sellerId', sellerId);
		return products.map(prod => new Product(prod));
	}

	// Find products by status
	static async findByStatus(status) {
		try {
			const products = await queryByField(TABLES.PRODUCTS, 'status-index', 'status', status);
			return products.map(prod => new Product(prod));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const { scanItems } = require('@utils/dynamodb');
				const allProducts = await scanItems(TABLES.PRODUCTS);
				const filteredProducts = allProducts.filter(prod => prod.status === status);
				return filteredProducts.map(prod => new Product(prod));
			}
			throw error;
		}
	}

	// Find products by platform
	static async findByPlatform(platform) {
		const products = await queryByField(TABLES.PRODUCTS, 'platform-index', 'platforms', platform);
		return products.map(prod => new Product(prod));
	}

	// Find products by target audience
	static async findByTargetAudience(audience) {
		const products = await queryByField(TABLES.PRODUCTS, 'audience-index', 'targetAudience', audience);
		return products.map(prod => new Product(prod));
	}

	// Find products by supported language
	static async findByLanguage(language) {
		const products = await queryByField(TABLES.PRODUCTS, 'language-index', 'supportedLanguages', language);
		return products.map(prod => new Product(prod));
	}

	// Update product
	async save() {
		if (this.id) {
			// Update existing product - include all properties except internal ones
			const updates = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					updates[key] = value;
				}
			}
			const updatedProduct = await updateItem(TABLES.PRODUCTS, this.id, updates);
			Object.assign(this, updatedProduct);
			return this;
		} else {
			// Create new product - include all properties except internal ones
			const productData = {};
			const excludeFields = ['id', 'createdAt', 'updatedAt'];
			
			// Include all properties that are not in excludeFields
			for (const [key, value] of Object.entries(this)) {
				if (!excludeFields.includes(key) && value !== undefined) {
					productData[key] = value;
				}
			}
			const product = await Product.create(productData);
			Object.assign(this, product);
			return this;
		}
	}

	// Delete product
	async remove() {
		if (this.id) {
			await deleteItem(TABLES.PRODUCTS, this.id);
			return true;
		}
		return false;
	}

	// AI-specific methods
	
	// Update AI status
	updateAIStatus(status) {
		this.aiStatus = status;
		return this;
	}

	// Set AI extraction data
	setAIExtractionData(extractionData) {
		this.aiExtractionData = extractionData;
		this.aiConfidence = extractionData.extractionMetadata?.confidence || 0;
		this.aiCompleteness = extractionData.extractionMetadata?.dataCompleteness || 0;
		this.aiGenerated = true;
		return this;
	}

	// Set AI categorization
	setAICategorization(categorization) {
		this.aiCategorization = categorization;
		return this;
	}

	// Set AI generated images
	setAIGeneratedImages(images) {
		this.aiGeneratedImages = images;
		return this;
	}

	// Set AI metadata
	setAIMetadata(metadata) {
		this.aiMetadata = metadata;
		return this;
	}

	// Get AI confidence level
	getAIConfidenceLevel() {
		if (this.aiConfidence >= 0.8 && this.aiCompleteness >= 0.8) {
			return 'high';
		} else if (this.aiConfidence >= 0.6 || this.aiCompleteness >= 0.6) {
			return 'medium';
		} else {
			return 'low';
		}
	}

	// Check if AI data needs review
	needsAIReview() {
		return this.aiStatus === 'needs_review' || this.aiStatus === 'requires_manual_entry';
	}

	// Get AI summary for display
	getAISummary() {
		return {
			isAIGenerated: this.aiGenerated,
			confidence: this.aiConfidence,
			completeness: this.aiCompleteness,
			status: this.aiStatus,
			confidenceLevel: this.getAIConfidenceLevel(),
			needsReview: this.needsAIReview(),
			hasImages: !!(this.aiGeneratedImages?.mainBanner || this.aiGeneratedImages?.thumbnail),
			hasCategorization: !!(this.aiCategorization?.mainCategory),
			extractionDate: this.aiMetadata?.extractedAt
		};
	}

	// Find products by AI status
	static async findByAIStatus(aiStatus) {
		try {
			const products = await queryByField(TABLES.PRODUCTS, 'ai-status-index', 'aiStatus', aiStatus);
			return products.map(prod => new Product(prod));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const { scanItems } = require('@utils/dynamodb');
				const allProducts = await scanItems(TABLES.PRODUCTS);
				const filteredProducts = allProducts.filter(prod => prod.aiStatus === aiStatus);
				return filteredProducts.map(prod => new Product(prod));
			}
			throw error;
		}
	}

	// Find AI-generated products
	static async findAIGenerated() {
		try {
			const products = await queryByField(TABLES.PRODUCTS, 'ai-generated-index', 'aiGenerated', true);
			return products.map(prod => new Product(prod));
		} catch (error) {
			if (error.name === 'ValidationException' && error.message.includes('does not have the specified index')) {
				// Fallback to scan if GSI doesn't exist
				const { scanItems } = require('@utils/dynamodb');
				const allProducts = await scanItems(TABLES.PRODUCTS);
				const filteredProducts = allProducts.filter(prod => prod.aiGenerated === true);
				return filteredProducts.map(prod => new Product(prod));
			}
			throw error;
		}
	}

	// Find products needing AI review
	static async findNeedingAIReview() {
		const pendingProducts = await Product.findByAIStatus('needs_review');
		const manualProducts = await Product.findByAIStatus('requires_manual_entry');
		return [...pendingProducts, ...manualProducts];
	}
}

module.exports = Product;
