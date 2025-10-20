/**
 * URL Generator Service
 * Generates different URL variations for better data extraction
 */

class URLGeneratorService {
	/**
	 * Generate URL variations for a given website
	 * @param {string} websiteUrl - Base website URL
	 * @returns {Object} Object containing different URL variations
	 */
	generateUrlVariations(websiteUrl) {
		try {
			// Parse the base URL
			const baseUrl = new URL(websiteUrl);
			const baseDomain = `${baseUrl.protocol}//${baseUrl.hostname}`;
			
			// Define URL variations to try - these will be automatically appended to the base domain
			const variations = {
				base: websiteUrl,
				pricing: [
					`${baseDomain}/pricing`,
					`${baseDomain}/pricing/`,
					`${baseDomain}/price`,
					`${baseDomain}/price/`,
					`${baseDomain}/plan`,
					`${baseDomain}/plan/`,
					`${baseDomain}/plans`,
					`${baseDomain}/plans/`,
					`${baseDomain}/pricing-plans`,
					`${baseDomain}/pricing-plans/`
				],
				about: [
					`${baseDomain}/about`,
					`${baseDomain}/about/`,
					`${baseDomain}/about-us`,
					`${baseDomain}/about-us/`,
					`${baseDomain}/company`,
					`${baseDomain}/company/`,
					`${baseDomain}/our-story`,
					`${baseDomain}/our-story/`,
					`${baseDomain}/team`,
					`${baseDomain}/team/`
				],
				features: [
					`${baseDomain}/features`,
					`${baseDomain}/features/`,
					`${baseDomain}/product`,
					`${baseDomain}/product/`,
					`${baseDomain}/solutions`,
					`${baseDomain}/solutions/`,
					`${baseDomain}/capabilities`,
					`${baseDomain}/capabilities/`
				]
			};

			console.log(`🔗 Generated URL variations for ${websiteUrl}:`);
			console.log(`   Pricing URLs: ${variations.pricing.length} variations`);
			console.log(`   About URLs: ${variations.about.length} variations`);
			console.log(`   Features URLs: ${variations.features.length} variations`);

			return variations;
		} catch (error) {
			console.error('Error generating URL variations:', error);
			return {
				base: websiteUrl,
				pricing: [],
				about: [],
				features: []
			};
		}
	}

	/**
	 * Get all URLs to try for data extraction
	 * @param {string} websiteUrl - Base website URL
	 * @returns {Array} Array of URLs to try in order of priority
	 */
	getAllUrlsToTry(websiteUrl) {
		const variations = this.generateUrlVariations(websiteUrl);
		
		// Combine all URLs with priority order
		const allUrls = [
			variations.base, // Try base URL first
			...variations.pricing, // Then pricing pages
			...variations.about, // Then about pages
			...variations.features // Finally features pages
		];

		// Remove duplicates while preserving order
		return [...new Set(allUrls)];
	}

	/**
	 * Get pricing-specific URLs
	 * @param {string} websiteUrl - Base website URL
	 * @returns {Array} Array of pricing URLs
	 */
	getPricingUrls(websiteUrl) {
		const variations = this.generateUrlVariations(websiteUrl);
		return [variations.base, ...variations.pricing];
	}

	/**
	 * Get about-specific URLs
	 * @param {string} websiteUrl - Base website URL
	 * @returns {Array} Array of about URLs
	 */
	getAboutUrls(websiteUrl) {
		const variations = this.generateUrlVariations(websiteUrl);
		return [variations.base, ...variations.about];
	}

	/**
	 * Get features-specific URLs
	 * @param {string} websiteUrl - Base website URL
	 * @returns {Array} Array of features URLs
	 */
	getFeaturesUrls(websiteUrl) {
		const variations = this.generateUrlVariations(websiteUrl);
		return [variations.base, ...variations.features];
	}
}

module.exports = new URLGeneratorService();
