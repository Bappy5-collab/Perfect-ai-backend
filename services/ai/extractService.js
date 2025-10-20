const { openai } = require('./openaiClient');
const { extractionJsonSchema } = require('./schemas');
const WebScraperService = require('./webScraperService');

class ExtractService {
	/**
	 * Extract structured product data using OpenAI and web scraping
	 * @param {string} companyName - Company name
	 * @param {string} websiteUrl - Website URL
	 * @returns {Promise<Object>} Extracted product data
	 */
	async extractProductData(companyName, websiteUrl) {
		try {
			console.log(`🔍 Starting comprehensive data extraction for ${companyName}`);
			
			// Step 1: Extract comprehensive data from multiple URLs
			console.log('📊 Step 1: Extracting data from multiple URLs...');
			const scrapedData = await WebScraperService.extractComprehensiveData(websiteUrl, companyName);
			
			// Step 2: Use OpenAI to process and structure the scraped data
			console.log('🤖 Step 2: Processing data with AI...');
			const systemPrompt = [
				"You are a product data extractor that generates structured JSON data.",
				"IMPORTANT RULES:",
				"1. If a fact is unknown or uncertain, output null. Never guess specifics.",
				"2. Minimize hallucination. Only include information that can be reasonably inferred.",
				"3. Include missingFields, confidence, dataCompleteness, and a brief disclaimer.",
				"4. Use generic/typical phrasing when summarizing, but never add numerical claims not given in input.",
				"5. Return exactly the JSON schema called ProductExtraction.",
				"6. Use the scraped data provided to fill in as many fields as possible.",
				"7. For pricing, use the scraped pricing data if available, otherwise infer typical pricing models.",
				"8. For description, use scraped about data if available, otherwise infer from company name and website."
			].join('\n');

			const userPrompt = [
				`Company: ${companyName}`,
				`Website: ${websiteUrl}`,
				"",
				"SCRAPED DATA FROM MULTIPLE URLS:",
				"```json",
				JSON.stringify(scrapedData, null, 2),
				"```",
				"",
				"Use this scraped data to fill in the product information. If pricing data is available from /pricing, /price, or /plan pages, use it. If about data is available from /about pages, use it for descriptions.",
				"",
				"Focus on:",
				"- Product name and company information",
				"- Pricing information from scraped pricing pages",
				"- Description from scraped about pages",
				"- Features from scraped features pages",
				"- Common features and capabilities",
				"- Standard compliance and support information",
				"",
				"Return the exact JSON schema called ProductExtraction."
			].join('\n');

			const response = await openai.chat.completions.create({
				model: "gpt-4o-mini",
				temperature: 0,
				response_format: {
					type: "json_schema",
					json_schema: extractionJsonSchema
				},
				messages: [
					{ role: "system", content: systemPrompt },
					{ role: "user", content: userPrompt }
				],
				max_tokens: 4000
			});

			const content = response.choices[0]?.message?.content;
			if (!content) {
				throw new Error('No content returned from OpenAI');
			}

			const extractedData = JSON.parse(content);
			
			// Use scraped shortDescription or generate with AI if missing
			if (!extractedData.productInfo?.shortDescription || extractedData.productInfo.shortDescription.trim() === '') {
				// First try to get shortDescription from scraped data
				const scrapedShortDescription = this.extractShortDescriptionFromScrapedData(scrapedData);
				
				if (scrapedShortDescription) {
					console.log('📝 Using shortDescription from scraped data...');
					extractedData.productInfo.shortDescription = scrapedShortDescription;
				} else {
					console.log('📝 Generating shortDescription with AI...');
					extractedData.productInfo.shortDescription = await this.generateShortDescription(
						extractedData.productInfo.productName,
						extractedData.productInfo.companyName,
						extractedData.productInfo.description,
						scrapedData
					);
				}
			}
			
			// Add extraction metadata with scraped data info
			extractedData.extractionMetadata = {
				...extractedData.extractionMetadata,
				extractedAt: new Date().toISOString(),
				modelUsed: 'gpt-4o-mini',
				tokensUsed: response.usage?.total_tokens || 0,
				processingTime: Date.now(),
				scrapedData: {
					hasPricingData: !!scrapedData.pricing,
					hasAboutData: !!scrapedData.about,
					hasFeaturesData: !!scrapedData.features,
					hasImages: !!scrapedData.images,
					urlsAttempted: scrapedData.urlsAttempted
				},
				shortDescriptionSource: this.getShortDescriptionSource(extractedData, scrapedData)
			};

			// Store the raw scraped data for reference
			extractedData.rawScrapedData = scrapedData;

			console.log(`✅ Data extraction completed with scraped data`);
			return extractedData;

		} catch (error) {
			console.error('Error in extractProductData:', error);
			throw new Error(`Product extraction failed: ${error.message}`);
		}
	}

	/**
	 * Extract short description from scraped data
	 * @param {Object} scrapedData - Scraped data from multiple URLs
	 * @returns {string|null} Extracted short description
	 */
	extractShortDescriptionFromScrapedData(scrapedData) {
		// Priority order for short description sources
		const sources = [
			scrapedData.about?.shortDescription,
			scrapedData.pricing?.shortDescription,
			scrapedData.features?.shortDescription
		];

		for (const source of sources) {
			if (source && source.trim() && source.length >= 20 && source.length <= 300) {
				console.log(`✅ Found shortDescription in scraped data: "${source}"`);
				return source.trim();
			}
		}

		console.log('⚠️ No valid shortDescription found in scraped data');
		return null;
	}

	/**
	 * Determine the source of shortDescription
	 * @param {Object} extractedData - Extracted product data
	 * @param {Object} scrapedData - Scraped data from multiple URLs
	 * @returns {string} Source of shortDescription
	 */
	getShortDescriptionSource(extractedData, scrapedData) {
		if (!extractedData.productInfo?.shortDescription) {
			return 'missing';
		}

		// Check if it came from scraped data
		const scrapedShortDescription = this.extractShortDescriptionFromScrapedData(scrapedData);
		if (scrapedShortDescription && extractedData.productInfo.shortDescription.includes(scrapedShortDescription.substring(0, 50))) {
			return 'scraped';
		}

		// Check if it was generated by AI (fallback)
		return 'ai_generated';
	}

	/**
	 * Generate short description using AI when missing
	 * @param {string} productName - Product name
	 * @param {string} companyName - Company name
	 * @param {string} description - Full description
	 * @param {Object} scrapedData - Scraped data from multiple URLs
	 * @returns {Promise<string>} Generated short description
	 */
	async generateShortDescription(productName, companyName, description, scrapedData) {
		try {
			const systemPrompt = [
				"You are a marketing copywriter that creates compelling short descriptions for software products.",
				"IMPORTANT RULES:",
				"1. Create a concise, engaging short description (max 300 characters)",
				"2. Focus on the main value proposition and key benefits",
				"3. Use action-oriented language",
				"4. Make it compelling and clear",
				"5. Include the product name and main purpose",
				"6. Avoid technical jargon - use simple, clear language"
			].join('\n');

			const userPrompt = [
				`Product: ${productName}`,
				`Company: ${companyName}`,
				`Description: ${description || 'No description available'}`,
				"",
				"SCRAPED DATA:",
				scrapedData.pricing ? `Pricing: ${JSON.stringify(scrapedData.pricing, null, 2)}` : 'No pricing data',
				scrapedData.about ? `About: ${JSON.stringify(scrapedData.about, null, 2)}` : 'No about data',
				scrapedData.features ? `Features: ${JSON.stringify(scrapedData.features, null, 2)}` : 'No features data',
				"",
				"Create a compelling short description that captures the essence of this product and its main value proposition."
			].join('\n');

			const response = await openai.chat.completions.create({
				model: "gpt-4o-mini",
				temperature: 0.7,
				messages: [
					{ role: "system", content: systemPrompt },
					{ role: "user", content: userPrompt }
				],
				max_tokens: 150
			});

			const shortDescription = response.choices[0]?.message?.content?.trim();
			
			if (!shortDescription) {
				// Fallback short description
				return `${productName} by ${companyName} - A powerful software solution for your business needs.`;
			}

			// Ensure it's not too long
			if (shortDescription.length > 300) {
				return shortDescription.substring(0, 297) + '...';
			}

			console.log(`✅ Generated shortDescription: "${shortDescription}"`);
			return shortDescription;

		} catch (error) {
			console.error('Error generating shortDescription:', error);
			// Fallback short description
			return `${productName} by ${companyName} - A powerful software solution for your business needs.`;
		}
	}

	/**
	 * Validate extracted data quality
	 * @param {Object} extractedData - Extracted product data
	 * @returns {Object} Validation result
	 */
	validateExtractedData(extractedData) {
		const issues = [];
		const warnings = [];

		// Check required fields
		if (!extractedData.productInfo?.productName) {
			issues.push('Product name is missing');
		}

		if (!extractedData.productInfo?.companyName) {
			issues.push('Company name is missing');
		}

		// Check confidence levels
		const confidence = extractedData.extractionMetadata?.confidence || 0;
		const completeness = extractedData.extractionMetadata?.dataCompleteness || 0;

		if (confidence < 0.5) {
			warnings.push('Low confidence score - manual review recommended');
		}

		if (completeness < 0.5) {
			warnings.push('Low data completeness - manual review recommended');
		}

		// Check for null values in critical fields
		const criticalFields = [
			'productInfo.description',
			'pricing.model'
		];

		criticalFields.forEach(field => {
			const value = this.getNestedValue(extractedData, field);
			if (value === null || value === undefined) {
				warnings.push(`Critical field ${field} is null`);
			}
		});

		// Check shortDescription specifically (will be generated if missing)
		if (!extractedData.productInfo?.shortDescription || extractedData.productInfo.shortDescription.trim() === '') {
			warnings.push('Short description is missing - will be generated with AI');
		}

		return {
			isValid: issues.length === 0,
			issues,
			warnings,
			confidence,
			completeness,
			recommendedAction: this.getRecommendedAction(confidence, completeness)
		};
	}

	/**
	 * Get nested value from object using dot notation
	 * @param {Object} obj - Object to search
	 * @param {string} path - Dot notation path
	 * @returns {*} Value at path
	 */
	getNestedValue(obj, path) {
		return path.split('.').reduce((current, key) => current?.[key], obj);
	}

	/**
	 * Determine recommended action based on confidence and completeness
	 * @param {number} confidence - Confidence score (0-1)
	 * @param {number} completeness - Completeness score (0-1)
	 * @returns {string} Recommended action
	 */
	getRecommendedAction(confidence, completeness) {
		if (confidence >= 0.8 && completeness >= 0.8) {
			return 'auto_approved';
		} else if (confidence >= 0.6 || completeness >= 0.6) {
			return 'needs_review';
		} else {
			return 'requires_manual_entry';
		}
	}
}

module.exports = new ExtractService();
