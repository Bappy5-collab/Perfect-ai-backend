const { openai } = require('./openaiClient');
const { categorizationJsonSchema } = require('./schemas');
const TaxonomyService = require('./taxonomy');

class CategorizeService {
	/**
	 * Categorize product using OpenAI and taxonomy
	 * @param {Object} extractedData - Extracted product data
	 * @returns {Promise<Object>} Categorization result
	 */
	async categorizeProduct(extractedData) {
		try {
			const taxonomy = TaxonomyService.getTaxonomy();
			
			const systemPrompt = [
				"You are a strict taxonomy engine for software product categorization.",
				"IMPORTANT RULES:",
				"1. Use ONLY categories that appear in the provided taxonomy CSV.",
				"2. Prefer the most specific category (Level 3) when applicable.",
				"3. If no exact match exists, choose the closest available category.",
				"4. Provide confidence scores and reasoning for your choices.",
				"5. Return exactly the JSON schema called ProductCategory."
			].join('\n');

			const userPrompt = [
				"TAXONOMY CSV:",
				"```csv",
				taxonomy,
				"```",
				"",
				"PRODUCT SUMMARY:",
				JSON.stringify({
					name: extractedData?.productInfo?.productName,
					description: extractedData?.productInfo?.description,
					shortDescription: extractedData?.productInfo?.shortDescription,
					features: extractedData?.productInfo?.keyFeatures,
					audience: extractedData?.marketing?.targetAudience,
					tagline: extractedData?.marketing?.tagline
				}, null, 2),
				"",
				"Based on the product information above, categorize it using the provided taxonomy.",
				"Return the exact JSON schema called ProductCategory."
			].join('\n');

			const response = await openai.chat.completions.create({
				model: "gpt-4o-mini",
				temperature: 0,
				response_format: {
					type: "json_schema",
					json_schema: categorizationJsonSchema
				},
				messages: [
					{ role: "system", content: systemPrompt },
					{ role: "user", content: userPrompt }
				],
				max_tokens: 2000
			});

			const content = response.choices[0]?.message?.content;
			if (!content) {
				throw new Error('No content returned from OpenAI');
			}

			const categorization = JSON.parse(content);
			
			// Add categorization metadata
			categorization.categorizedAt = new Date().toISOString();
			categorization.modelUsed = 'gpt-4o-mini';
			categorization.tokensUsed = response.usage?.total_tokens || 0;

			// Validate categorization against taxonomy
			const validation = this.validateCategorization(categorization);
			categorization.validation = validation;

			return categorization;

		} catch (error) {
			console.error('Error in categorizeProduct:', error);
			throw new Error(`Product categorization failed: ${error.message}`);
		}
	}

	/**
	 * Validate categorization against taxonomy
	 * @param {Object} categorization - Categorization result
	 * @returns {Object} Validation result
	 */
	validateCategorization(categorization) {
		const { mainCategory, subCategory, subSubCategory } = categorization;
		
		const isValid = TaxonomyService.validateCategory(mainCategory, subCategory, subSubCategory);
		
		return {
			isValid,
			mainCategoryValid: TaxonomyService.validateCategory(mainCategory, subCategory),
			subCategoryValid: TaxonomyService.validateCategory(mainCategory, subCategory),
			subSubCategoryValid: subSubCategory ? TaxonomyService.validateCategory(mainCategory, subCategory, subSubCategory) : true,
			message: isValid ? 'Valid categorization' : 'Category not found in taxonomy'
		};
	}

	/**
	 * Get alternative categories for a product
	 * @param {Object} extractedData - Extracted product data
	 * @param {number} limit - Maximum number of alternatives
	 * @returns {Promise<Array>} Alternative categories
	 */
	async getAlternativeCategories(extractedData, limit = 3) {
		try {
			const taxonomy = TaxonomyService.getTaxonomy();
			const parsedTaxonomy = TaxonomyService.parseTaxonomy();
			
			const systemPrompt = [
				"You are a product categorization assistant.",
				"Given a product description, suggest alternative categories from the provided taxonomy.",
				"Return up to 3 alternative categories with confidence scores."
			].join('\n');

			const userPrompt = [
				"TAXONOMY OPTIONS:",
				"```csv",
				taxonomy,
				"```",
				"",
				"PRODUCT:",
				`Name: ${extractedData?.productInfo?.productName}`,
				`Description: ${extractedData?.productInfo?.description}`,
				`Features: ${extractedData?.productInfo?.keyFeatures?.join(', ')}`,
				"",
				"Suggest alternative categories (different from the main one) with confidence scores."
			].join('\n');

			const response = await openai.chat.completions.create({
				model: "gpt-4o-mini",
				temperature: 0.3,
				messages: [
					{ role: "system", content: systemPrompt },
					{ role: "user", content: userPrompt }
				],
				max_tokens: 1000
			});

			const content = response.choices[0]?.message?.content;
			return this.parseAlternativeCategories(content, parsedTaxonomy);

		} catch (error) {
			console.error('Error getting alternative categories:', error);
			return [];
		}
	}

	/**
	 * Parse alternative categories from AI response
	 * @param {string} content - AI response content
	 * @param {Object} taxonomy - Parsed taxonomy
	 * @returns {Array} Alternative categories
	 */
	parseAlternativeCategories(content, taxonomy) {
		// Simple parsing - in production, you might want more sophisticated parsing
		const alternatives = [];
		const lines = content.split('\n').filter(line => line.trim());
		
		lines.forEach(line => {
			const match = line.match(/([^,]+),\s*([^,]+)(?:,\s*([^,]+))?/);
			if (match) {
				const [, main, sub, subSub] = match;
				if (taxonomy.categories.some(cat => 
					cat.mainCategory === main.trim() && 
					cat.subCategory === sub.trim()
				)) {
					alternatives.push({
						mainCategory: main.trim(),
						subCategory: sub.trim(),
						subSubCategory: subSub?.trim() || null,
						confidence: 0.7 // Default confidence for alternatives
					});
				}
			}
		});

		return alternatives.slice(0, 3);
	}
}

module.exports = new CategorizeService();
