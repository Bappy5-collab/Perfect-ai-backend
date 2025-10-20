const { sendResponseMsg } = require('@utils/common');
const TaxonomyService = require('@services/ai/taxonomy');

class TaxonomyController {
	/**
	 * Get current taxonomy
	 * GET /api/taxonomy
	 */
	async getTaxonomy(req, res) {
		try {
			const taxonomy = TaxonomyService.getTaxonomy();
			const parsed = TaxonomyService.parseTaxonomy();

			const response = {
				raw: taxonomy,
				parsed: parsed,
				stats: {
					totalCategories: parsed.categories.length,
					mainCategories: parsed.mainCategories.length,
					subCategories: parsed.subCategories.length,
					subSubCategories: parsed.subSubCategories.length
				}
			};

			return sendResponseMsg(res, 'Taxonomy retrieved successfully', true, 200, response);

		} catch (error) {
			console.error('Error in getTaxonomy:', error);
			return sendResponseMsg(res, `Failed to get taxonomy: ${error.message}`, false, 500);
		}
	}

	/**
	 * Update taxonomy
	 * PUT /api/taxonomy
	 */
	async updateTaxonomy(req, res) {
		try {
			const { taxonomy } = req.body;

			if (!taxonomy || typeof taxonomy !== 'string') {
				return sendResponseMsg(res, 'Taxonomy CSV string is required', false, 400);
			}

			// Validate CSV format
			const lines = taxonomy.split('\n').filter(line => line.trim());
			if (lines.length < 2) {
				return sendResponseMsg(res, 'Taxonomy must have at least a header and one data row', false, 400);
			}

			const [header, ...rows] = lines;
			const headerColumns = header.split(',').map(col => col.trim());
			
			if (headerColumns.length < 2) {
				return sendResponseMsg(res, 'Taxonomy must have at least Main and Sub columns', false, 400);
			}

			// Validate data rows
			const validationErrors = [];
			rows.forEach((row, index) => {
				const columns = row.split(',').map(col => col.trim());
				if (columns.length < 2) {
					validationErrors.push(`Row ${index + 2}: Must have at least Main and Sub categories`);
				}
				if (columns[0] === '' || columns[1] === '') {
					validationErrors.push(`Row ${index + 2}: Main and Sub categories cannot be empty`);
				}
			});

			if (validationErrors.length > 0) {
				return sendResponseMsg(res, `Taxonomy validation failed: ${validationErrors.join(', ')}`, false, 400);
			}

			// Update taxonomy
			const updatedTaxonomy = TaxonomyService.updateTaxonomy(taxonomy);
			const parsed = TaxonomyService.parseTaxonomy();

			const response = {
				raw: updatedTaxonomy,
				parsed: parsed,
				stats: {
					totalCategories: parsed.categories.length,
					mainCategories: parsed.mainCategories.length,
					subCategories: parsed.subCategories.length,
					subSubCategories: parsed.subSubCategories.length
				},
				updatedAt: new Date().toISOString()
			};

			return sendResponseMsg(res, 'Taxonomy updated successfully', true, 200, response);

		} catch (error) {
			console.error('Error in updateTaxonomy:', error);
			return sendResponseMsg(res, `Failed to update taxonomy: ${error.message}`, false, 500);
		}
	}

	/**
	 * Validate category
	 * POST /api/taxonomy/validate
	 */
	async validateCategory(req, res) {
		try {
			const { mainCategory, subCategory, subSubCategory } = req.body;

			if (!mainCategory || !subCategory) {
				return sendResponseMsg(res, 'Main category and sub category are required', false, 400);
			}

			const isValid = TaxonomyService.validateCategory(mainCategory, subCategory, subSubCategory);

			const response = {
				isValid,
				mainCategory,
				subCategory,
				subSubCategory: subSubCategory || null,
				message: isValid ? 'Category is valid' : 'Category not found in taxonomy'
			};

			return sendResponseMsg(res, 'Category validation completed', true, 200, response);

		} catch (error) {
			console.error('Error in validateCategory:', error);
			return sendResponseMsg(res, `Failed to validate category: ${error.message}`, false, 500);
		}
	}

	/**
	 * Get categories by main category
	 * GET /api/taxonomy/:mainCategory
	 */
	async getCategoriesByMain(req, res) {
		try {
			const { mainCategory } = req.params;

			const parsed = TaxonomyService.parseTaxonomy();
			const categories = parsed.categories.filter(cat => cat.mainCategory === mainCategory);

			if (categories.length === 0) {
				return sendResponseMsg(res, 'No categories found for the specified main category', false, 404);
			}

			const response = {
				mainCategory,
				categories: categories.map(cat => ({
					subCategory: cat.subCategory,
					subSubCategory: cat.subSubCategory
				})),
				count: categories.length
			};

			return sendResponseMsg(res, 'Categories retrieved successfully', true, 200, response);

		} catch (error) {
			console.error('Error in getCategoriesByMain:', error);
			return sendResponseMsg(res, `Failed to get categories: ${error.message}`, false, 500);
		}
	}

	/**
	 * Search categories
	 * GET /api/taxonomy/search?q=query
	 */
	async searchCategories(req, res) {
		try {
			const { q } = req.query;

			if (!q || q.trim().length < 2) {
				return sendResponseMsg(res, 'Search query must be at least 2 characters', false, 400);
			}

			const parsed = TaxonomyService.parseTaxonomy();
			const query = q.toLowerCase().trim();

			const matchingCategories = parsed.categories.filter(cat => 
				cat.mainCategory.toLowerCase().includes(query) ||
				cat.subCategory.toLowerCase().includes(query) ||
				(cat.subSubCategory && cat.subSubCategory.toLowerCase().includes(query))
			);

			const response = {
				query: q,
				results: matchingCategories.map(cat => ({
					mainCategory: cat.mainCategory,
					subCategory: cat.subCategory,
					subSubCategory: cat.subSubCategory,
					matchedField: this.getMatchedField(cat, query)
				})),
				count: matchingCategories.length
			};

			return sendResponseMsg(res, 'Search completed successfully', true, 200, response);

		} catch (error) {
			console.error('Error in searchCategories:', error);
			return sendResponseMsg(res, `Failed to search categories: ${error.message}`, false, 500);
		}
	}

	/**
	 * Get taxonomy statistics
	 * GET /api/taxonomy/stats
	 */
	async getTaxonomyStats(req, res) {
		try {
			const parsed = TaxonomyService.parseTaxonomy();

			// Calculate statistics
			const mainCategoryStats = {};
			parsed.categories.forEach(cat => {
				if (!mainCategoryStats[cat.mainCategory]) {
					mainCategoryStats[cat.mainCategory] = {
						subCategories: new Set(),
						subSubCategories: new Set()
					};
				}
				mainCategoryStats[cat.mainCategory].subCategories.add(cat.subCategory);
				if (cat.subSubCategory) {
					mainCategoryStats[cat.mainCategory].subSubCategories.add(cat.subSubCategory);
				}
			});

			// Convert sets to counts
			Object.keys(mainCategoryStats).forEach(main => {
				mainCategoryStats[main] = {
					subCategories: mainCategoryStats[main].subCategories.size,
					subSubCategories: mainCategoryStats[main].subSubCategories.size
				};
			});

			const response = {
				overall: {
					totalCategories: parsed.categories.length,
					mainCategories: parsed.mainCategories.length,
					subCategories: parsed.subCategories.length,
					subSubCategories: parsed.subSubCategories.length
				},
				byMainCategory: mainCategoryStats,
				lastUpdated: new Date().toISOString()
			};

			return sendResponseMsg(res, 'Taxonomy statistics retrieved successfully', true, 200, response);

		} catch (error) {
			console.error('Error in getTaxonomyStats:', error);
			return sendResponseMsg(res, `Failed to get taxonomy statistics: ${error.message}`, false, 500);
		}
	}

	/**
	 * Helper method to determine which field matched the search query
	 * @param {Object} category - Category object
	 * @param {string} query - Search query
	 * @returns {string} Matched field name
	 */
	getMatchedField(category, query) {
		if (category.mainCategory.toLowerCase().includes(query)) {
			return 'mainCategory';
		} else if (category.subCategory.toLowerCase().includes(query)) {
			return 'subCategory';
		} else if (category.subSubCategory && category.subSubCategory.toLowerCase().includes(query)) {
			return 'subSubCategory';
		}
		return 'unknown';
	}
}

module.exports = new TaxonomyController();
