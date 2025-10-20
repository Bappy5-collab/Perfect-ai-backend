const { sendResponseMsg } = require('@utils/common');
const Product = require('@models/products');
const { ExtractService, CategorizeService, ImageService, TaxonomyService } = require('@services/ai');

class AIProductController {
	/**
	 * Submit product for AI processing
	 * POST /api/ai-products/submit
	 */
	async submitProduct(req, res) {
		try {
			const { companyName, websiteUrl } = req.body;

			// Validate input
			if (!companyName || !websiteUrl) {
				return sendResponseMsg(res, 'Company name and website URL are required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`Starting AI processing for ${companyName} - ${websiteUrl}`);

			// Step 1: Extract product data
			console.log('Step 1: Extracting product data...');
			const extractionData = await ExtractService.extractProductData(companyName, websiteUrl);
			
			// Validate extraction data
			const validation = ExtractService.validateExtractedData(extractionData);
			if (!validation.isValid) {
				return sendResponseMsg(res, `Extraction validation failed: ${validation.issues.join(', ')}`, false, 400);
			}

			// Step 2: Categorize product
			console.log('Step 2: Categorizing product...');
			const categorization = await CategorizeService.categorizeProduct(extractionData);

			// Step 3: Generate images
			console.log('Step 3: Generating images...');
			const generatedImages = await ImageService.generateImages(extractionData, categorization);

			// Step 4: Determine AI status
			const aiStatus = validation.recommendedAction;

			// Step 5: Create product with AI data
			console.log('Step 5: Creating product...');
			const productData = {
				name: extractionData.productInfo.productName,
				description: extractionData.productInfo.description,
				shortDescription: extractionData.productInfo.shortDescription,
				companyName: extractionData.productInfo.companyName,
				website: extractionData.productInfo.website,
				status: aiStatus === 'auto_approved' ? 'active' : 'pending',
				
				// AI-specific fields
				aiGenerated: true,
				aiConfidence: extractionData.extractionMetadata.confidence,
				aiCompleteness: extractionData.extractionMetadata.dataCompleteness,
				aiStatus: aiStatus,
				aiExtractionData: extractionData,
				aiCategorization: categorization,
				aiGeneratedImages: generatedImages,
				aiMetadata: {
					extractedAt: new Date().toISOString(),
					modelsUsed: {
						extraction: 'gpt-4o-mini',
						categorization: 'gpt-4o-mini',
						images: 'dall-e-3'
					},
					totalTokensUsed: (extractionData.extractionMetadata?.tokensUsed || 0) + (categorization.tokensUsed || 0),
					processingTime: Date.now()
				}
			};

			const product = await Product.create(productData);

			// Prepare response
			const response = {
				product: {
					id: product.id,
					name: product.name,
					companyName: product.companyName,
					status: product.status,
					aiStatus: product.aiStatus,
					aiSummary: product.getAISummary()
				},
				extraction: {
					confidence: extractionData.extractionMetadata.confidence,
					completeness: extractionData.extractionMetadata.dataCompleteness,
					missingFields: extractionData.extractionMetadata.missingFields,
					notes: extractionData.extractionMetadata.extractionNotes
				},
				categorization: {
					mainCategory: categorization.mainCategory,
					subCategory: categorization.subCategory,
					subSubCategory: categorization.subSubCategory,
					confidence: categorization.confidence,
					reasoning: categorization.reasoning
				},
				images: {
					banner: generatedImages.mainBanner,
					thumbnail: generatedImages.thumbnail
				},
				validation: {
					recommendedAction: aiStatus,
					warnings: validation.warnings,
					issues: validation.issues
				}
			};

			console.log(`AI processing completed for ${companyName}. Status: ${aiStatus}`);

			return res.status(201).json({
				message: 'Product submitted successfully for AI processing',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in submitProduct:', error);
			return sendResponseMsg(res, `AI processing failed: ${error.message}`, false, 500);
		}
	}

	/**
	 * Get AI processing status
	 * GET /api/ai-products/:id/status
	 */
	async getProcessingStatus(req, res) {
		try {
			const { id } = req.params;

			const product = await Product.findById(id);
			if (!product) {
				return sendResponseMsg(res, 'Product not found', false, 404);
			}

			if (!product.aiGenerated) {
				return sendResponseMsg(res, 'Product was not processed by AI', false, 400);
			}

			const response = {
				productId: product.id,
				productName: product.name,
				aiStatus: product.aiStatus,
				aiSummary: product.getAISummary(),
				extraction: product.aiExtractionData ? {
					confidence: product.aiConfidence,
					completeness: product.aiCompleteness,
					missingFields: product.aiExtractionData.extractionMetadata?.missingFields || [],
					notes: product.aiExtractionData.extractionMetadata?.extractionNotes
				} : null,
				categorization: product.aiCategorization ? {
					mainCategory: product.aiCategorization.mainCategory,
					subCategory: product.aiCategorization.subCategory,
					subSubCategory: product.aiCategorization.subSubCategory,
					confidence: product.aiCategorization.confidence
				} : null,
				images: product.aiGeneratedImages ? {
					hasBanner: !!product.aiGeneratedImages.mainBanner,
					hasThumbnail: !!product.aiGeneratedImages.thumbnail
				} : null
			};

			return sendResponseMsg(res, 'AI processing status retrieved successfully', true, 200, response);

		} catch (error) {
			console.error('Error in getProcessingStatus:', error);
			return sendResponseMsg(res, `Failed to get processing status: ${error.message}`, false, 500);
		}
	}

	/**
	 * Approve AI-generated product
	 * POST /api/ai-products/:id/approve
	 */
	async approveProduct(req, res) {
		try {
			const { id } = req.params;
			const { forceApprove = false } = req.body;

			const product = await Product.findById(id);
			if (!product) {
				return sendResponseMsg(res, 'Product not found', false, 404);
			}

			if (!product.aiGenerated) {
				return sendResponseMsg(res, 'Product was not processed by AI', false, 400);
			}

			// Check if product can be approved
			if (!forceApprove && product.aiStatus === 'requires_manual_entry') {
				return sendResponseMsg(res, 'Product requires manual entry and cannot be auto-approved', false, 400);
			}

			// Update product status
			product.updateAIStatus('auto_approved');
			product.status = 'active';
			await product.save();

			const response = {
				productId: product.id,
				productName: product.name,
				status: product.status,
				aiStatus: product.aiStatus,
				approvedAt: new Date().toISOString()
			};

			return sendResponseMsg(res, 'Product approved successfully', true, 200, response);

		} catch (error) {
			console.error('Error in approveProduct:', error);
			return sendResponseMsg(res, `Failed to approve product: ${error.message}`, false, 500);
		}
	}

	/**
	 * Reject AI-generated product
	 * POST /api/ai-products/:id/reject
	 */
	async rejectProduct(req, res) {
		try {
			const { id } = req.params;
			const { reason } = req.body;

			const product = await Product.findById(id);
			if (!product) {
				return sendResponseMsg(res, 'Product not found', false, 404);
			}

			if (!product.aiGenerated) {
				return sendResponseMsg(res, 'Product was not processed by AI', false, 400);
			}

			// Update product status
			product.updateAIStatus('rejected');
			product.status = 'rejected';
			await product.save();

			const response = {
				productId: product.id,
				productName: product.name,
				status: product.status,
				aiStatus: product.aiStatus,
				rejectionReason: reason,
				rejectedAt: new Date().toISOString()
			};

			return sendResponseMsg(res, 'Product rejected successfully', true, 200, response);

		} catch (error) {
			console.error('Error in rejectProduct:', error);
			return sendResponseMsg(res, `Failed to reject product: ${error.message}`, false, 500);
		}
	}

	/**
	 * Get products needing AI review
	 * GET /api/ai-products/needing-review
	 */
	async getProductsNeedingReview(req, res) {
		try {
			const { page = 1, limit = 20 } = req.query;
			const offset = (page - 1) * limit;

			const products = await Product.findNeedingAIReview();
			const paginatedProducts = products.slice(offset, offset + parseInt(limit));

			const response = {
				products: paginatedProducts.map(product => ({
					id: product.id,
					name: product.name,
					companyName: product.companyName,
					aiStatus: product.aiStatus,
					aiSummary: product.getAISummary(),
					createdAt: product.createdAt
				})),
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total: products.length,
					pages: Math.ceil(products.length / limit)
				}
			};

			return sendResponseMsg(res, 'Products needing review retrieved successfully', true, 200, response);

		} catch (error) {
			console.error('Error in getProductsNeedingReview:', error);
			return sendResponseMsg(res, `Failed to get products needing review: ${error.message}`, false, 500);
		}
	}

	/**
	 * Get AI-generated products
	 * GET /api/ai-products/ai-generated
	 */
	async getAIGeneratedProducts(req, res) {
		try {
			const { page = 1, limit = 20, status } = req.query;
			const offset = (page - 1) * limit;

			let products;
			if (status) {
				products = await Product.findByAIStatus(status);
			} else {
				products = await Product.findAIGenerated();
			}

			const paginatedProducts = products.slice(offset, offset + parseInt(limit));

			const response = {
				products: paginatedProducts.map(product => ({
					id: product.id,
					name: product.name,
					companyName: product.companyName,
					status: product.status,
					aiStatus: product.aiStatus,
					aiSummary: product.getAISummary(),
					createdAt: product.createdAt
				})),
				pagination: {
					page: parseInt(page),
					limit: parseInt(limit),
					total: products.length,
					pages: Math.ceil(products.length / limit)
				}
			};

			return sendResponseMsg(res, 'AI-generated products retrieved successfully', true, 200, response);

		} catch (error) {
			console.error('Error in getAIGeneratedProducts:', error);
			return sendResponseMsg(res, `Failed to get AI-generated products: ${error.message}`, false, 500);
		}
	}

	/**
	 * Regenerate images for a product
	 * POST /api/ai-products/:id/regenerate-images
	 */
	async regenerateImages(req, res) {
		try {
			const { id } = req.params;

			const product = await Product.findById(id);
			if (!product) {
				return sendResponseMsg(res, 'Product not found', false, 404);
			}

			if (!product.aiGenerated) {
				return sendResponseMsg(res, 'Product was not processed by AI', false, 400);
			}

			// Regenerate images
			const generatedImages = await ImageService.generateImages(
				product.aiExtractionData, 
				product.aiCategorization
			);

			// Update product with new images
			product.setAIGeneratedImages(generatedImages);
			await product.save();

			const response = {
				productId: product.id,
				productName: product.name,
				images: {
					banner: generatedImages.mainBanner,
					thumbnail: generatedImages.thumbnail
				},
				regeneratedAt: new Date().toISOString()
			};

			return sendResponseMsg(res, 'Images regenerated successfully', true, 200, response);

		} catch (error) {
			console.error('Error in regenerateImages:', error);
			return sendResponseMsg(res, `Failed to regenerate images: ${error.message}`, false, 500);
		}
	}
}

module.exports = new AIProductController();
