const { openai } = require('./openaiClient');
const WebScraperService = require('./webScraperService');
const URLGeneratorService = require('./urlGenerator');

class DataTransformationService {
	/**
	 * Transform scraped data into DynamoDB product format
	 * @param {Object} scrapedData - Raw scraped data
	 * @param {string} companyName - Company name
	 * @param {string} websiteUrl - Website URL
	 * @returns {Promise<Object>} Transformed product data in DynamoDB format
	 */
	async transformToProductFormat(scrapedData, companyName, websiteUrl) {
		try {
			console.log('🔄 Transforming scraped data to DynamoDB format...');

			// Extract basic information
			const basicInfo = this.extractBasicInfo(scrapedData, companyName, websiteUrl);
			
			// Transform pricing data
			const pricing = await this.transformPricingData(scrapedData.pricing);
			
			// Transform features data
			const features = this.transformFeaturesData(scrapedData.features);
			
			// Transform marketing data (including images in gallery)
			const marketing = await this.transformMarketingData(scrapedData, companyName);
			
			// Generate SEO configuration
			const seoConfig = await this.generateSEOConfig(basicInfo, scrapedData);
			
			// Create the complete product object
			const productData = {
				// Basic information
				name: basicInfo.productName,
				description: basicInfo.shortDescription,
				overview: basicInfo.overview,
				slug: basicInfo.slug,
				
				// Basic info section
				basicInfo: {
					productName: basicInfo.productName,
					shortDescription: basicInfo.shortDescription,
					longDescription: basicInfo.longDescription,
					overview: basicInfo.overview,
					slug: basicInfo.slug,
					productId: basicInfo.productId,
					productStatus: 'active',
					providerCompany: companyName,
					launchDate: new Date().toISOString().split('T')[0],
					categories: [], // Will be filled by AI categorization
					tags: basicInfo.tags
				},
				
				// Pricing section
				pricing: pricing,
				pricePlans: pricing.plans,
				
				// Marketing section
				marketing: {
					marketing: marketing
				},
				
				
				// SEO configuration
				seoConfig: seoConfig,
				
				// Status and metadata
				status: 'approved',
				platforms: [],
				supportedLanguages: [],
				targetAudience: marketing.targetAudience ? [marketing.targetAudience] : [],
				
				// Integration and operational (empty for now)
				integration: {
					endpoints: {},
					auth: {},
					webhooks: {},
					slas: {}
				},
				operational: {
					supportConfig: {},
					monitoring: {},
					payoutConfig: {}
				},
				payment: {
					paymentConfig: {},
					paymentMode: 'managed'
				},
				taxLegal: {
					refundPolicy: {},
					taxConfig: {},
					commission: {},
					compliance: {}
				},
				
				// Social and other fields
				Social: [],
				docLink: '',
				affiliateLink: '',
				video: '',
				image: '',
				sellerId: '',
				
				// Timestamps
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
				
				// URLs attempted (for debugging)
				urlsAttempted: scrapedData.urlsAttempted
			};

			console.log('✅ Data transformation completed');
			return productData;

		} catch (error) {
			console.error('Error in transformToProductFormat:', error);
			throw new Error(`Data transformation failed: ${error.message}`);
		}
	}

	/**
	 * Extract basic information from scraped data
	 * @param {Object} scrapedData - Scraped data
	 * @param {string} companyName - Company name
	 * @param {string} websiteUrl - Website URL
	 * @returns {Object} Basic information
	 */
	extractBasicInfo(scrapedData, companyName, websiteUrl) {
		const productName = scrapedData.about?.companyInfo ? 
			`${companyName} - ${scrapedData.about.companyInfo.split(' ').slice(0, 3).join(' ')}` : 
			companyName;

		const shortDescription = scrapedData.about?.shortDescription || 
			scrapedData.pricing?.shortDescription || 
			scrapedData.features?.shortDescription || 
			`${companyName} - A powerful software solution for your business needs.`;

		const longDescription = scrapedData.about?.description || 
			scrapedData.about?.companyInfo || 
			shortDescription;

		const overview = scrapedData.about?.description || 
			scrapedData.features?.features?.slice(0, 3).join('. ') || 
			shortDescription;

		// Generate slug
		const slug = this.generateSlug(productName);

		// Generate product ID
		const productId = this.generateProductId(companyName);

		// Extract tags from features
		const tags = this.extractTags(scrapedData);

		return {
			productName,
			shortDescription,
			longDescription,
			overview,
			slug,
			productId,
			tags
		};
	}

	/**
	 * Transform pricing data to DynamoDB format
	 * @param {Object} pricingData - Raw pricing data
	 * @returns {Promise<Object>} Transformed pricing data
	 */
	async transformPricingData(pricingData) {
		if (!pricingData || !pricingData.plans || pricingData.plans.length === 0) {
			return {
				pricingModel: 'subscription',
				baseCurrency: 'USD',
				plans: []
			};
		}

		const plans = pricingData.plans.map((plan, index) => ({
			id: (index + 1).toString(),
			planId: `${this.generateSlug(plan.name)}_monthly`,
			name: plan.name,
			frequency: 'monthly',
			basePrice: this.extractPrice(plan.price),
			setupFee: '',
			isPopular: plan.name.toLowerCase().includes('pro') || plan.name.toLowerCase().includes('standard'),
			features: plan.features || []
		}));

		return {
			pricingModel: pricingData.pricingModel || 'subscription',
			baseCurrency: pricingData.currency || 'USD',
			plans: plans
		};
	}

	/**
	 * Transform features data
	 * @param {Object} featuresData - Raw features data
	 * @returns {Object} Transformed features data
	 */
	transformFeaturesData(featuresData) {
		if (!featuresData || !featuresData.features) {
			return [];
		}

		return featuresData.features.slice(0, 10); // Limit to 10 features
	}

	/**
	 * Transform marketing data using AI
	 * @param {Object} scrapedData - Scraped data
	 * @param {string} companyName - Company name
	 * @returns {Promise<Object>} Transformed marketing data
	 */
	async transformMarketingData(scrapedData, companyName) {
		try {
			const systemPrompt = [
				"You are a marketing expert that creates compelling marketing content for software products.",
				"IMPORTANT RULES:",
				"1. Create professional, engaging marketing content",
				"2. Use the scraped data to inform your content",
				"3. Focus on value propositions and benefits",
				"4. Keep content concise but compelling",
				"5. Return valid JSON format"
			].join('\n');

			const userPrompt = [
				`Company: ${companyName}`,
				"",
				"SCRAPED DATA:",
				scrapedData.pricing ? `Pricing: ${JSON.stringify(scrapedData.pricing, null, 2)}` : 'No pricing data',
				scrapedData.about ? `About: ${JSON.stringify(scrapedData.about, null, 2)}` : 'No about data',
				scrapedData.features ? `Features: ${JSON.stringify(scrapedData.features, null, 2)}` : 'No features data',
				"",
				"Create marketing content including:",
				"- keywords (array of relevant keywords)",
				"- targetAudience (who should use this product)",
				"- seoTitle (compelling SEO title)",
				"- seoDescription (SEO meta description)",
				"- privacyPolicy (brief privacy policy)",
				"- termsOfService (brief terms of service)",
				"- productWebsite (main website URL)",
				"- supportPortal (support URL)",
				"- documentation (documentation URL)",
				"- videoDemoUrl (demo video URL if available)",
				"- interactiveDemoUrl (interactive demo URL if available)",
				"- isAffiliate (boolean)",
				"- affiliateBaseUrl (affiliate URL)",
				"- affiliateTrackingId (tracking ID)",
				"- referralCommission (number between 0-1)",
				"- cookieDuration (number in days)",
				"- trustMetrics (object with numberOfUsers, averageRating, yearEstablished)",
				"- awards (array of awards)",
				"- testimonials (array of testimonials)",
				"- gallery (array of image URLs)",
				"- customAffiliateParameters (array)"
			].join('\n');

			const response = await openai.chat.completions.create({
				model: "gpt-4o-mini",
				temperature: 0.7,
				messages: [
					{ role: "system", content: systemPrompt },
					{ role: "user", content: userPrompt }
				],
				max_tokens: 2000
			});

			const marketingContent = JSON.parse(response.choices[0]?.message?.content || '{}');

			// Merge with scraped data and add defaults
			return {
				keywords: marketingContent.keywords || [companyName.toLowerCase()],
				targetAudience: marketingContent.targetAudience || 'Business professionals',
				seoTitle: marketingContent.seoTitle || `${companyName} - Professional Software Solution`,
				seoDescription: marketingContent.seoDescription || `Discover ${companyName}, the professional software solution for your business needs.`,
				privacyPolicy: marketingContent.privacyPolicy || 'Privacy policy available on our website',
				termsOfService: marketingContent.termsOfService || 'Terms of service available on our website',
				productWebsite: scrapedData.urlsAttempted?.pricing?.[0] || '',
				supportPortal: marketingContent.supportPortal || 'Support available through our website',
				documentation: marketingContent.documentation || 'Documentation available on our website',
				videoDemoUrl: marketingContent.videoDemoUrl || '',
				interactiveDemoUrl: marketingContent.interactiveDemoUrl || '',
				isAffiliate: marketingContent.isAffiliate || false,
				affiliateBaseUrl: marketingContent.affiliateBaseUrl || '',
				affiliateTrackingId: marketingContent.affiliateTrackingId || '',
				referralCommission: marketingContent.referralCommission || 0.1,
				cookieDuration: marketingContent.cookieDuration || 30,
				trustMetrics: marketingContent.trustMetrics || {
					numberOfUsers: 1000,
					averageRating: 4.5,
					yearEstablished: new Date().getFullYear()
				},
				awards: marketingContent.awards || ['Industry Leader'],
				testimonials: marketingContent.testimonials || [],
				gallery: this.extractAllImageUrls(scrapedData.images),
				customAffiliateParameters: marketingContent.customAffiliateParameters || []
			};

		} catch (error) {
			console.error('Error generating marketing data:', error);
			// Return default marketing data
			return {
				keywords: [companyName.toLowerCase()],
				targetAudience: 'Business professionals',
				seoTitle: `${companyName} - Professional Software Solution`,
				seoDescription: `Discover ${companyName}, the professional software solution for your business needs.`,
				privacyPolicy: 'Privacy policy available on our website',
				termsOfService: 'Terms of service available on our website',
				productWebsite: '',
				supportPortal: 'Support available through our website',
				documentation: 'Documentation available on our website',
				videoDemoUrl: '',
				interactiveDemoUrl: '',
				isAffiliate: false,
				affiliateBaseUrl: '',
				affiliateTrackingId: '',
				referralCommission: 0.1,
				cookieDuration: 30,
				trustMetrics: {
					numberOfUsers: 1000,
					averageRating: 4.5,
					yearEstablished: new Date().getFullYear()
				},
				awards: ['Industry Leader'],
				testimonials: [],
				gallery: this.extractAllImageUrls(scrapedData.images),
				customAffiliateParameters: []
			};
		}
	}

	/**
	 * Generate SEO configuration using AI
	 * @param {Object} basicInfo - Basic product information
	 * @param {Object} scrapedData - Scraped data
	 * @returns {Promise<Object>} SEO configuration
	 */
	async generateSEOConfig(basicInfo, scrapedData) {
		try {
			const systemPrompt = [
				"You are an SEO expert that creates optimized SEO content for software products.",
				"IMPORTANT RULES:",
				"1. Create SEO-optimized titles and descriptions",
				"2. Include relevant keywords",
				"3. Keep titles under 60 characters",
				"4. Keep descriptions under 160 characters",
				"5. Make content compelling and click-worthy"
			].join('\n');

			const userPrompt = [
				`Product: ${basicInfo.productName}`,
				`Description: ${basicInfo.shortDescription}`,
				"",
				"SCRAPED DATA:",
				scrapedData.features ? `Features: ${JSON.stringify(scrapedData.features.features?.slice(0, 5), null, 2)}` : 'No features data',
				"",
				"Create SEO configuration with:",
				"- title (SEO-optimized title)",
				"- keywords (comma-separated keywords)",
				"- description (SEO meta description)"
			].join('\n');

			const response = await openai.chat.completions.create({
				model: "gpt-4o-mini",
				temperature: 0.7,
				messages: [
					{ role: "system", content: systemPrompt },
					{ role: "user", content: userPrompt }
				],
				max_tokens: 500
			});

			const seoContent = JSON.parse(response.choices[0]?.message?.content || '{}');

			return {
				title: seoContent.title || basicInfo.productName,
				keywords: seoContent.keywords || basicInfo.productName,
				description: seoContent.description || basicInfo.shortDescription
			};

		} catch (error) {
			console.error('Error generating SEO config:', error);
			return {
				title: basicInfo.productName,
				keywords: basicInfo.productName,
				description: basicInfo.shortDescription
			};
		}
	}

	/**
	 * Generate slug from product name
	 * @param {string} name - Product name
	 * @returns {string} Generated slug
	 */
	generateSlug(name) {
		return name
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.trim('-');
	}

	/**
	 * Generate product ID
	 * @param {string} companyName - Company name
	 * @returns {string} Generated product ID
	 */
	generateProductId(companyName) {
		const timestamp = Date.now().toString(36);
		const companySlug = this.generateSlug(companyName);
		return `${companySlug}-${timestamp}`;
	}

	/**
	 * Extract tags from scraped data
	 * @param {Object} scrapedData - Scraped data
	 * @returns {Array} Extracted tags
	 */
	extractTags(scrapedData) {
		const tags = new Set();
		
		// Add company name as tag
		if (scrapedData.about?.companyInfo) {
			tags.add(scrapedData.about.companyInfo.split(' ')[0].toLowerCase());
		}
		
		// Add feature-based tags
		if (scrapedData.features?.features) {
			scrapedData.features.features.slice(0, 3).forEach(feature => {
				const words = feature.toLowerCase().split(' ');
				words.forEach(word => {
					if (word.length > 3 && !['with', 'that', 'this', 'your', 'for', 'and', 'the'].includes(word)) {
						tags.add(word);
					}
				});
			});
		}
		
		return Array.from(tags).slice(0, 5);
	}

	/**
	 * Extract price from price string
	 * @param {string} priceString - Price string
	 * @returns {string} Extracted price
	 */
	extractPrice(priceString) {
		if (!priceString) return '0';
		
		const match = priceString.match(/\$?(\d+(?:\.\d{2})?)/);
		return match ? match[1] : '0';
	}

	/**
	 * Transform images data to DynamoDB format
	 * @param {Object} imagesData - Raw images data
	 * @returns {Object} Transformed images data
	 */
	transformImagesData(imagesData) {
		if (!imagesData) {
			return {
				mainBanner: null,
				thumbnail: null,
				logo: null,
				allImages: [],
				logos: [],
				banners: [],
				icons: [],
				scrapedAt: new Date().toISOString(),
				source: 'web_scraping'
			};
		}

		return {
			mainBanner: imagesData.mainBanner ? {
				url: imagesData.mainBanner.url,
				size: this.getImageSize(imagesData.mainBanner),
				purpose: 'marketplace_listing',
				source: 'web_scraping',
				scrapedAt: imagesData.scrapedAt,
				alt: imagesData.mainBanner.alt,
				priority: imagesData.mainBanner.priority
			} : null,
			thumbnail: imagesData.thumbnail ? {
				url: imagesData.thumbnail.url,
				size: this.getImageSize(imagesData.thumbnail),
				purpose: 'app_icon',
				source: 'web_scraping',
				scrapedAt: imagesData.scrapedAt,
				alt: imagesData.thumbnail.alt,
				priority: imagesData.thumbnail.priority
			} : null,
			logo: imagesData.logo ? {
				url: imagesData.logo.url,
				size: this.getImageSize(imagesData.logo),
				purpose: 'logo',
				source: 'web_scraping',
				scrapedAt: imagesData.scrapedAt,
				alt: imagesData.logo.alt,
				priority: imagesData.logo.priority,
				type: imagesData.logo.type
			} : null,
			allImages: imagesData.allImages || [],
			logos: imagesData.logos || [],
			banners: imagesData.banners || [],
			icons: imagesData.icons || [],
			scrapedAt: imagesData.scrapedAt || new Date().toISOString(),
			source: imagesData.source || 'web_scraping',
			totalImages: (imagesData.allImages || []).length,
			logoCount: (imagesData.logos || []).length,
			bannerCount: (imagesData.banners || []).length,
			iconCount: (imagesData.icons || []).length
		};
	}

	/**
	 * Extract all image URLs from scraped images data
	 * @param {Object} imagesData - Scraped images data
	 * @returns {Array} Array of image URLs
	 */
	extractAllImageUrls(imagesData) {
		if (!imagesData) return [];
		
		const imageUrls = [];
		
		// Add main banner if available
		if (imagesData.mainBanner?.url) {
			imageUrls.push(imagesData.mainBanner.url);
		}
		
		// Add thumbnail if available
		if (imagesData.thumbnail?.url) {
			imageUrls.push(imagesData.thumbnail.url);
		}
		
		// Add logo if available
		if (imagesData.logo?.url) {
			imageUrls.push(imagesData.logo.url);
		}
		
		// Add all images from allImages array
		if (imagesData.allImages && Array.isArray(imagesData.allImages)) {
			imagesData.allImages.forEach(img => {
				if (img.url && !imageUrls.includes(img.url)) {
					imageUrls.push(img.url);
				}
			});
		}
		
		// Add logos
		if (imagesData.logos && Array.isArray(imagesData.logos)) {
			imagesData.logos.forEach(img => {
				if (img.url && !imageUrls.includes(img.url)) {
					imageUrls.push(img.url);
				}
			});
		}
		
		// Add banners
		if (imagesData.banners && Array.isArray(imagesData.banners)) {
			imagesData.banners.forEach(img => {
				if (img.url && !imageUrls.includes(img.url)) {
					imageUrls.push(img.url);
				}
			});
		}
		
		// Add icons
		if (imagesData.icons && Array.isArray(imagesData.icons)) {
			imagesData.icons.forEach(img => {
				if (img.url && !imageUrls.includes(img.url)) {
					imageUrls.push(img.url);
				}
			});
		}
		
		return imageUrls;
	}

	/**
	 * Get image size string
	 * @param {Object} img - Image object
	 * @returns {string} Size string
	 */
	getImageSize(img) {
		if (img.width && img.height) {
			return `${img.width}x${img.height}`;
		}
		return 'unknown';
	}
}

module.exports = new DataTransformationService();
