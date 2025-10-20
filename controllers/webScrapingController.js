const { sendResponseMsg, sendResponse } = require('@utils/common');
const WebScraperService = require('@services/ai/webScraperService');
const DataTransformationService = require('@services/ai/dataTransformationService');

class WebScrapingController {
	/**
	 * Extract comprehensive data from multiple URLs and transform to DynamoDB format
	 * POST /api/web-scraping/extract
	 */
	async extractData(req, res) {
		try {
			const { websiteUrl, companyName } = req.body;

			// Validate input
			if (!websiteUrl) {
				return sendResponseMsg(res, 'Website URL is required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`🔍 Starting web scraping and transformation for: ${websiteUrl}`);

			// Step 1: Extract comprehensive data
			const scrapedData = await WebScraperService.extractComprehensiveData(websiteUrl, companyName || 'Unknown');

			// Step 2: Transform to DynamoDB product format
			const productData = await DataTransformationService.transformToProductFormat(
				scrapedData, 
				companyName || 'Unknown', 
				websiteUrl
			);

			// Prepare response in DynamoDB format
			const response = {
				platforms: productData.platforms || [],
				status: productData.status || "approved",
				seoConfig: productData.seoConfig || {
					title: productData.name,
					keywords: productData.basicInfo?.tags?.join(', ') || productData.name,
					description: productData.description
				},
				subsubCategoryId: "", // Will be filled by categorization
				longDescription: productData.basicInfo?.longDescription || productData.description,
				supportedLanguages: productData.supportedLanguages || [],
				name: productData.name,
				image: productData.image || "",
				sellerId: productData.sellerId || "",
				categoryId: "", // Will be filled by categorization
				payment: productData.payment || {
					paymentConfig: {},
					paymentMode: "managed"
				},
				id: productData.basicInfo?.productId || `product-${Date.now()}`,
				Social: productData.Social || [],
				operational: productData.operational || {
					supportConfig: {},
					monitoring: {},
					payoutConfig: {}
				},
				docLink: productData.docLink || "",
				affiliateLink: productData.affiliateLink || "",
				taxLegal: productData.taxLegal || {
					refundPolicy: {},
					taxConfig: {},
					commission: {},
					compliance: {}
				},
				marketing: productData.marketing || {
					marketing: {
						keywords: productData.basicInfo?.tags || [],
						privacyPolicy: "Privacy policy available on our website",
						seoDescription: productData.description,
						videoDemoUrl: "",
						documentation: "Documentation available on our website",
						affiliateTrackingId: "",
						cookieDuration: 30,
						productLogo: "",
						termsOfService: "Terms of service available on our website",
						productWebsite: websiteUrl,
						seoTitle: productData.name,
						supportPortal: "Support available through our website",
						isAffiliate: false,
						affiliateBaseUrl: "",
						testimonials: [],
						customAffiliateParameters: [],
						targetAudience: "Business professionals",
						trustMetrics: {
							numberOfUsers: 1000,
							averageRating: 4.5,
							yearEstablished: new Date().getFullYear()
						},
						awards: ["Industry Leader"],
						interactiveDemoUrl: "",
						referralCommission: 0.1,
						gallery: []
					}
				},
				basicInfo: productData.basicInfo || {
					longDescription: productData.description,
					overview: productData.overview || productData.description,
					productId: productData.basicInfo?.productId || `product-${Date.now()}`,
					productStatus: "active",
					sunsetDate: "",
					providerCompany: companyName || "Unknown",
					launchDate: new Date().toISOString().split('T')[0],
					shortDescription: productData.description,
					categories: [],
					productName: productData.name,
					slug: productData.slug,
					tags: productData.basicInfo?.tags || []
				},
				overview: productData.overview || productData.description,
				slug: productData.slug,
				subCategoryId: "", // Will be filled by categorization
				createdAt: productData.createdAt || new Date().toISOString(),
				targetAudience: productData.targetAudience || [],
				integration: productData.integration || {
					endpoints: {},
					auth: {},
					webhooks: {},
					slas: {}
				},
				pricePlans: productData.pricePlans || [],
				updatedAt: productData.updatedAt || new Date().toISOString(),
				description: productData.description,
				pricing: productData.pricing || {
					pricingModel: "subscription",
					baseCurrency: "USD",
					plans: []
				},
				video: productData.video || "",
				// Include URLs attempted for debugging
				urlsAttempted: scrapedData.urlsAttempted
			};

			return sendResponse(res, 200, {
				message: 'Web scraping and transformation completed successfully',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in extractData:', error);
			return sendResponseMsg(res, `Web scraping failed: ${error.message}`, false, 500);
		}
	}

	/**
	 * Extract only pricing data
	 * POST /api/web-scraping/extract-pricing
	 */
	async extractPricing(req, res) {
		try {
			const { websiteUrl, companyName } = req.body;

			// Validate input
			if (!websiteUrl) {
				return sendResponseMsg(res, 'Website URL is required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`💰 Extracting pricing data from: ${websiteUrl}`);

			// Get pricing URLs
			const URLGeneratorService = require('@services/ai/urlGenerator');
			const pricingUrls = URLGeneratorService.getPricingUrls(websiteUrl);

			// Extract pricing data
			const pricingData = await WebScraperService.extractPricingData(pricingUrls, companyName || 'Unknown');

			const response = {
				websiteUrl,
				companyName: companyName || 'Unknown',
				pricingData,
				urlsAttempted: pricingUrls,
				success: !!pricingData
			};

			return sendResponse(res, 200, {
				message: 'Pricing extraction completed',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in extractPricing:', error);
			return sendResponseMsg(res, `Pricing extraction failed: ${error.message}`, false, 500);
		}
	}

	/**
	 * Extract only about data
	 * POST /api/web-scraping/extract-about
	 */
	async extractAbout(req, res) {
		try {
			const { websiteUrl, companyName } = req.body;

			// Validate input
			if (!websiteUrl) {
				return sendResponseMsg(res, 'Website URL is required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`ℹ️ Extracting about data from: ${websiteUrl}`);

			// Get about URLs
			const URLGeneratorService = require('@services/ai/urlGenerator');
			const aboutUrls = URLGeneratorService.getAboutUrls(websiteUrl);

			// Extract about data
			const aboutData = await WebScraperService.extractAboutData(aboutUrls, companyName || 'Unknown');

			const response = {
				websiteUrl,
				companyName: companyName || 'Unknown',
				aboutData,
				urlsAttempted: aboutUrls,
				success: !!aboutData
			};

			return sendResponse(res, 200, {
				message: 'About data extraction completed',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in extractAbout:', error);
			return sendResponseMsg(res, `About data extraction failed: ${error.message}`, false, 500);
		}
	}

	/**
	 * Extract only features data
	 * POST /api/web-scraping/extract-features
	 */
	async extractFeatures(req, res) {
		try {
			const { websiteUrl, companyName } = req.body;

			// Validate input
			if (!websiteUrl) {
				return sendResponseMsg(res, 'Website URL is required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`⚡ Extracting features data from: ${websiteUrl}`);

			// Get features URLs
			const URLGeneratorService = require('@services/ai/urlGenerator');
			const featuresUrls = URLGeneratorService.getFeaturesUrls(websiteUrl);

			// Extract features data
			const featuresData = await WebScraperService.extractFeaturesData(featuresUrls, companyName || 'Unknown');

			const response = {
				websiteUrl,
				companyName: companyName || 'Unknown',
				featuresData,
				urlsAttempted: featuresUrls,
				success: !!featuresData
			};

			return sendResponse(res, 200, {
				message: 'Features extraction completed',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in extractFeatures:', error);
			return sendResponseMsg(res, `Features extraction failed: ${error.message}`, false, 500);
		}
	}

	/**
	 * Extract only images
	 * POST /api/web-scraping/extract-images
	 */
	async extractImages(req, res) {
		try {
			const { websiteUrl, companyName } = req.body;

			// Validate input
			if (!websiteUrl) {
				return sendResponseMsg(res, 'Website URL is required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`📸 Extracting images from: ${websiteUrl}`);

			// Extract images
			const imagesData = await WebScraperService.extractImages(websiteUrl, companyName || 'Unknown');

			const response = {
				websiteUrl,
				companyName: companyName || 'Unknown',
				imagesData,
				success: !!(imagesData.mainBanner || imagesData.thumbnail)
			};

			return sendResponse(res, 200, {
				message: 'Images extraction completed',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in extractImages:', error);
			return sendResponseMsg(res, `Images extraction failed: ${error.message}`, false, 500);
		}
	}

	/**
	 * Extract data and transform to DynamoDB product format
	 * POST /api/web-scraping/extract-product-format
	 */
	async extractProductFormat(req, res) {
		try {
			const { websiteUrl, companyName } = req.body;

			// Validate input
			if (!websiteUrl) {
				return sendResponseMsg(res, 'Website URL is required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`🔄 Extracting and transforming data for: ${websiteUrl}`);

			// Step 1: Extract comprehensive data
			const scrapedData = await WebScraperService.extractComprehensiveData(websiteUrl, companyName || 'Unknown');

			// Step 2: Transform to DynamoDB product format
			const productData = await DataTransformationService.transformToProductFormat(
				scrapedData, 
				companyName || 'Unknown', 
				websiteUrl
			);

			// Prepare response
			const response = {
				websiteUrl,
				companyName: companyName || 'Unknown',
				productData,
				scrapedDataSummary: {
					hasPricingData: !!scrapedData.pricing,
					hasAboutData: !!scrapedData.about,
					hasFeaturesData: !!scrapedData.features,
					hasImages: !!scrapedData.images,
					urlsAttempted: scrapedData.urlsAttempted
				},
				transformationMetadata: {
					transformedAt: new Date().toISOString(),
					hasPricing: productData.pricing.plans.length > 0,
					hasFeatures: productData.basicInfo.tags.length > 0,
					hasMarketing: !!productData.marketing.marketing,
					hasSEO: !!productData.seoConfig
				}
			};

			return sendResponse(res, 200, {
				message: 'Product data extraction and transformation completed successfully',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in extractProductFormat:', error);
			return sendResponseMsg(res, `Product format extraction failed: ${error.message}`, false, 500);
		}
	}

	/**
	 * Get URL variations for a website
	 * GET /api/web-scraping/url-variations?websiteUrl=https://example.com
	 */
	async getUrlVariations(req, res) {
		try {
			const { websiteUrl } = req.query;

			// Validate input
			if (!websiteUrl) {
				return sendResponseMsg(res, 'Website URL is required', false, 400);
			}

			// Validate URL format
			try {
				new URL(websiteUrl);
			} catch (error) {
				return sendResponseMsg(res, 'Invalid website URL format', false, 400);
			}

			console.log(`🔗 Generating URL variations for: ${websiteUrl}`);

			// Get URL variations
			const URLGeneratorService = require('@services/ai/urlGenerator');
			const variations = URLGeneratorService.generateUrlVariations(websiteUrl);

			const response = {
				websiteUrl,
				variations,
				totalUrls: {
					pricing: variations.pricing.length,
					about: variations.about.length,
					features: variations.features.length,
					total: variations.pricing.length + variations.about.length + variations.features.length + 1
				}
			};

			return sendResponse(res, 200, {
				message: 'URL variations generated successfully',
				success: true,
				data: response
			});

		} catch (error) {
			console.error('Error in getUrlVariations:', error);
			return sendResponseMsg(res, `URL variations generation failed: ${error.message}`, false, 500);
		}
	}
}

module.exports = new WebScrapingController();