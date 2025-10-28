const { sendResponseMsg } = require('@utils/common');
const Product = require('@models/products');
const { ExtractService, CategorizeService, ImageService, TaxonomyService } = require('@services/ai');
const { chromium } = require('playwright');
const OpenAI = require('openai');

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Extracts structured pricing information from a given URL using Playwright + GPT-4o-mini.
 * Returns an object with pricing tiers, currency, and metadata.
 */
async function extractPricingData(url) {
	let browser;
	try {
	  console.log(`🧭 Visiting pricing page: ${url}`);
  
	  // ✅ Launch Chromium safely (Render-compatible)
	  browser = await chromium.launch({
		headless: true,
		args: [
		  '--no-sandbox',
		  '--disable-setuid-sandbox',
		  '--disable-dev-shm-usage',
		  '--disable-gpu',
		  '--no-zygote',
		  '--single-process'
		]
	  });
	  
  
	  const page = await browser.newPage();
  
	  // ✅ Go to page with generous timeout and wait for JS rendering
	  await page.goto(url, { waitUntil: 'networkidle', timeout: 40000 });
	  await page.waitForSelector('body', { timeout: 10000 });
	  await page.waitForTimeout(3000);
  
	  // ✅ Extract visible text
	  const text = await page.evaluate(() => document.body.innerText || '');
	  console.log(`📄 Extracted ${text.length} characters of visible text from ${url}`);
	  await browser.close();
  
	  // ✅ Skip empty pages
	  if (!text || text.length < 500) {
		console.warn(`⚠️ Page had too little content for AI extraction (${text.length} chars).`);
		return null;
	  }
  
	  // ✅ AI prompt for parsing pricing
	  const prompt = `
		Extract structured SaaS pricing information from the following text.
		Return ONLY valid JSON in this exact format:
		{
		  "tiers": [
			{ "tierName": "string", "price": "string", "billingCycle": "string|null", "features": ["string"] }
		  ],
		  "currency": "string|null"
		}
		----
		${text.slice(0, 12000)}
	  `;
  
	  console.log(`🤖 Sending pricing text to AI model for structured parsing...`);
  
	  const completion = await openai.chat.completions.create({
		model: 'gpt-4o-mini',
		messages: [
		  { role: 'system', content: 'You are a precise SaaS pricing extractor that outputs valid JSON.' },
		  { role: 'user', content: prompt }
		],
		temperature: 0.2
	  });
  
	  const content = completion.choices?.[0]?.message?.content?.trim() || '';
  
	  let parsed;
	  try {
		parsed = JSON.parse(content);
	  } catch (err) {
		console.error('⚠️ Failed to parse AI JSON response:', content);
		return null;
	  }
  
	  // ✅ Return structured object
	  return {
		...parsed,
		url,
		scrapedAt: new Date().toISOString(),
		source: 'ai_web_scraper'
	  };
  
	} catch (err) {
	  console.error(`❌ extractPricingData error for ${url}:`, err.message);
	  if (browser) await browser.close().catch(() => {});
	  return null;
	}
  }
  
  
class AIProductController {
	/**
	 * Submit product for AI processing
	 * POST /api/ai-products/submit
	 */
	async submitProduct(req, res) {
		try {
		  const { companyName, websiteUrl } = req.body;
	
		  // 1️⃣ Validate inputs
		  if (!companyName || !websiteUrl)
			return res.status(400).json({ success: false, message: 'Company name and website URL are required' });
	
		  try {
			new URL(websiteUrl);
		  } catch {
			return res.status(400).json({ success: false, message: 'Invalid website URL format' });
		  }
	
		  console.log(`🚀 Starting AI processing for ${companyName} - ${websiteUrl}`);
	
		  // 2️⃣ Extract product info
		  const extractionData = await ExtractService.extractProductData(companyName, websiteUrl);
	
		  // 3️⃣ Try pricing extraction
		  const pricingUrls = [
			`${websiteUrl}/pricing`,
			`${websiteUrl}/plans`,
			`${websiteUrl}/subscriptions`,
			`${websiteUrl}/pricing-plans`,
			`${websiteUrl}/pricing-table`,
		  ];
	
		  let pricingData = null;
		  for (const candidate of pricingUrls) {
			try {
			  pricingData = await extractPricingData(candidate);
			  if (pricingData?.tiers?.length > 0) break;
			} catch (err) {
			  console.log(`❌ Pricing not found at ${candidate}: ${err.message}`);
			}
		  }
	
		  // 4️⃣ Categorize & Images
		  const categorization = await CategorizeService.categorizeProduct(extractionData);
		  const generatedImages = await ImageService.generateImages(extractionData, categorization);
	
		  const createdAt = new Date().toISOString();
		  const updatedAt = createdAt;
	
		  const pricePlans = (pricingData?.tiers || []).map((tier, index) => ({
			id: `${index + 1}`,
			basePrice: tier.monthlyPrice || tier.price || '',
			features: tier.features || [],
			frequency: tier.billingCycle || 'monthly',
			isPopular: tier.isPopular || false,
			name: tier.name || tier.tierName || `Plan ${index + 1}`,
			planId: '',
			setupFee: '',
		  }));
	// formating
		  const finalResponse = {
			
			affiliateLink: extractionData.marketing?.affiliateBaseUrl || websiteUrl,
			basicInfo: {
			  launchDate: extractionData.productInfo?.launchDate || '',
			  longDescription: extractionData.productInfo?.description || '',
			  primaryCategory: categorization.mainCategory || '',
		
			  productName: extractionData.productInfo?.productName || companyName,
			  productStatus: 'draft',
			  providerCompany: extractionData.productInfo?.companyName || companyName,
			  shortDescription: extractionData.productInfo?.shortDescription || '',
			  subCategory: categorization.subCategory || '',
			  subsubCategory: categorization.subSubCategory || '',
			  sunsetDate: '',
			  tags: [
				extractionData.productInfo?.keyFeatures?.join(', ') ||
				  'software, SaaS, AI platform, automation',
			  ],
			},
			categoryId: categorization.mainCategory || '',
			createdAt,
			description: extractionData.productInfo?.shortDescription || '',
			docLink: websiteUrl,
			image: generatedImages?.thumbnail?.url || '',
			integration: { auth: {}, endpoints: {}, slas: {}, webhooks: {} },
			longDescription: extractionData.productInfo?.description || '',
			marketing: {
			  marketing: {
				affiliateBaseUrl: extractionData.marketing?.affiliateBaseUrl || websiteUrl,
				affiliateTrackingId: '',
				awards: extractionData.marketing?.awards || [],
				cookieDuration: 30,
				customAffiliateParameters: [],
				documentation: websiteUrl,
				gallery: generatedImages?.allImages?.map((img) => img.url) || [],
				interactiveDemoUrl: '',
				isAffiliate: !!extractionData.marketing?.affiliateBaseUrl,
				keywords: [
				  `${companyName} pricing, ${companyName} review, ${companyName} platform`,
				],
				privacyPolicy: websiteUrl,
				productLogo: generatedImages?.thumbnail?.url || '',
				productWebsite: websiteUrl,
				referralCommission: 0,
				seoDescription: extractionData.productInfo?.shortDescription || '',
				seoTitle: `${companyName} — AI SaaS Tool`,
				supportPortal: websiteUrl,
				targetAudience:
				  extractionData.marketing?.targetAudience ||
				  'businesses, teams, developers',
				termsOfService: websiteUrl,
				testimonials: extractionData.marketing?.testimonials || [],
				trustMetrics: {
				  averageRating: 0,
				  numberOfUsers: 0,
				  yearEstablished: new Date().getFullYear(),
				},
				videoDemoUrl: websiteUrl,
			  },
			},
			name: extractionData.productInfo?.productName || companyName,
			operational: { monitoring: {}, payoutConfig: {}, supportConfig: {} },
			payment: { paymentConfig: {}, paymentMode: 'managed' },
			platforms: [],
			pricePlans,
			pricing: {
			  baseCurrency: pricingData?.currency || 'USD',
			  plans: pricePlans,
			  pricingModel: pricingData?.model || 'subscription',
			},
			sellerId: '',
			seoConfig: {
			  description: extractionData.productInfo?.shortDescription || '',
			  keywords: `${companyName} pricing, ${companyName} review, SaaS`,
			  title: `${companyName} — AI SaaS Platform`,
			},
			slug: companyName.toLowerCase().replace(/\s+/g, '-'),
			Social: [{ description: '', icon: null, SocialName: '' }],
			status: 'approved',
			subCategoryId: categorization.subCategory || '',
			subsubCategoryId: categorization.subSubCategory || '',
			supportedLanguages: [],
			targetAudience: [
			  extractionData.marketing?.targetAudience ||
				'businesses, teams, enterprises',
			],
			taxLegal: {
			  commission: {},
			  compliance: {},
			  refundPolicy: {},
			  taxConfig: {},
			},
			updatedAt,
			video: websiteUrl,
		  };
	
		  console.log(`✅ AI processing completed for ${companyName}`);
	
		  return res.status(200).json({
			success: true,
			message: 'Product AI data generated successfully',
			data: finalResponse,
		  });
		} catch (error) {
		  console.error('💥 Error in submitProduct:', error);
		  return res
			.status(500)
			.json({ success: false, message: `AI processing failed: ${error.message}` });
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
