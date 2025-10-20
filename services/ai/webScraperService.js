const axios = require('axios');
const cheerio = require('cheerio');
const puppeteer = require('puppeteer');
const URLGeneratorService = require('./urlGenerator');

class WebScraperService {
	constructor() {
		this.userAgent = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36';
		this.timeout = 30000; // 30 seconds
	}

	/**
	 * Extract comprehensive data from multiple URLs
	 * @param {string} websiteUrl - Base website URL
	 * @param {string} companyName - Company name for context
	 * @returns {Promise<Object>} Comprehensive extracted data
	 */
	async extractComprehensiveData(websiteUrl, companyName) {
		try {
			console.log(`🔍 Extracting comprehensive data from: ${websiteUrl}`);
			
			// Get URL variations
			const pricingUrls = URLGeneratorService.getPricingUrls(websiteUrl);
			const aboutUrls = URLGeneratorService.getAboutUrls(websiteUrl);
			const featuresUrls = URLGeneratorService.getFeaturesUrls(websiteUrl);
			
			// Extract data from different page types
			const [pricingData, aboutData, featuresData, images] = await Promise.all([
				this.extractPricingData(pricingUrls, companyName),
				this.extractAboutData(aboutUrls, companyName),
				this.extractFeaturesData(featuresUrls, companyName),
				this.extractImages(websiteUrl, companyName)
			]);

			// Combine all data
			const comprehensiveData = {
				pricing: pricingData,
				about: aboutData,
				features: featuresData,
				images: images,
				extractedAt: new Date().toISOString(),
				source: 'comprehensive_scraping',
				urlsAttempted: {
					pricing: pricingUrls,
					about: aboutUrls,
					features: featuresUrls
				}
			};

			console.log(`✅ Comprehensive data extraction completed`);
			return comprehensiveData;

		} catch (error) {
			console.error('Error in extractComprehensiveData:', error);
			return {
				pricing: null,
				about: null,
				features: null,
				images: null,
				extractedAt: new Date().toISOString(),
				source: 'comprehensive_scraping',
				error: error.message
			};
		}
	}

	/**
	 * Extract pricing data from multiple pricing URLs
	 * @param {Array} pricingUrls - Array of pricing URLs to try
	 * @param {string} companyName - Company name for context
	 * @returns {Promise<Object>} Pricing data
	 */
	async extractPricingData(pricingUrls, companyName) {
		for (const url of pricingUrls) {
			try {
				console.log(`💰 Trying pricing URL: ${url}`);
				const data = await this.scrapePricingPage(url);
				if (data && this.hasValidPricingData(data)) {
					console.log(`✅ Found pricing data at: ${url}`);
					return {
						...data,
						sourceUrl: url,
						extractedAt: new Date().toISOString()
					};
				}
			} catch (error) {
				console.log(`❌ Failed to extract from ${url}: ${error.message}`);
				continue;
			}
		}
		
		console.log(`⚠️ No pricing data found in any pricing URLs`);
		return null;
	}

	/**
	 * Extract about data from multiple about URLs
	 * @param {Array} aboutUrls - Array of about URLs to try
	 * @param {string} companyName - Company name for context
	 * @returns {Promise<Object>} About data
	 */
	async extractAboutData(aboutUrls, companyName) {
		for (const url of aboutUrls) {
			try {
				console.log(`ℹ️ Trying about URL: ${url}`);
				const data = await this.scrapeAboutPage(url);
				if (data && this.hasValidAboutData(data)) {
					console.log(`✅ Found about data at: ${url}`);
					return {
						...data,
						sourceUrl: url,
						extractedAt: new Date().toISOString()
					};
				}
			} catch (error) {
				console.log(`❌ Failed to extract from ${url}: ${error.message}`);
				continue;
			}
		}
		
		console.log(`⚠️ No about data found in any about URLs`);
		return null;
	}

	/**
	 * Extract features data from multiple features URLs
	 * @param {Array} featuresUrls - Array of features URLs to try
	 * @param {string} companyName - Company name for context
	 * @returns {Promise<Object>} Features data
	 */
	async extractFeaturesData(featuresUrls, companyName) {
		for (const url of featuresUrls) {
			try {
				console.log(`⚡ Trying features URL: ${url}`);
				const data = await this.scrapeFeaturesPage(url);
				if (data && this.hasValidFeaturesData(data)) {
					console.log(`✅ Found features data at: ${url}`);
					return {
						...data,
						sourceUrl: url,
						extractedAt: new Date().toISOString()
					};
				}
			} catch (error) {
				console.log(`❌ Failed to extract from ${url}: ${error.message}`);
				continue;
			}
		}
		
		console.log(`⚠️ No features data found in any features URLs`);
		return null;
	}

	/**
	 * Extract images from a website
	 * @param {string} websiteUrl - Website URL to scrape
	 * @param {string} companyName - Company name for context
	 * @returns {Promise<Object>} Extracted images with metadata
	 */
	async extractImages(websiteUrl, companyName) {
		try {
			console.log(`🔍 Scraping images from: ${websiteUrl}`);

			// First try with axios + cheerio (faster)
			let images = await this.scrapeWithAxios(websiteUrl);
			
			// If no good images found, try with Puppeteer (more thorough)
			if (!images.mainBanner && !images.thumbnail) {
				console.log('📸 No images found with axios, trying Puppeteer...');
				images = await this.scrapeWithPuppeteer(websiteUrl);
			}

			// Filter and validate images
			const filteredImages = this.filterImages(images, companyName);

			return {
				mainBanner: filteredImages.mainBanner || null,
				thumbnail: filteredImages.thumbnail || null,
				allImages: filteredImages.allImages || [],
				scrapedAt: new Date().toISOString(),
				source: 'web_scraping'
			};

		} catch (error) {
			console.error('Error in extractImages:', error);
			return {
				mainBanner: null,
				thumbnail: null,
				allImages: [],
				scrapedAt: new Date().toISOString(),
				source: 'web_scraping',
				error: error.message
			};
		}
	}

	/**
	 * Scrape images using axios + cheerio
	 * @param {string} websiteUrl - Website URL
	 * @returns {Promise<Object>} Scraped images
	 */
	async scrapeWithAxios(websiteUrl) {
		try {
			const response = await axios.get(websiteUrl, {
				headers: {
					'User-Agent': this.userAgent,
					'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
					'Accept-Language': 'en-US,en;q=0.5',
					'Accept-Encoding': 'gzip, deflate',
					'Connection': 'keep-alive',
					'Upgrade-Insecure-Requests': '1'
				},
				timeout: this.timeout,
				maxRedirects: 5
			});

			const $ = cheerio.load(response.data);
			const images = [];

			// Extract all images
			$('img').each((index, element) => {
				const src = $(element).attr('src');
				const alt = $(element).attr('alt') || '';
				const width = $(element).attr('width');
				const height = $(element).attr('height');
				const classList = $(element).attr('class') || '';

				if (src) {
					const absoluteUrl = this.resolveUrl(websiteUrl, src);
					images.push({
						url: absoluteUrl,
						alt: alt,
						width: width ? parseInt(width) : null,
						height: height ? parseInt(height) : null,
						class: classList,
						priority: this.calculateImagePriority(alt, classList, width, height)
					});
				}
			});

			// Also check for background images in CSS
			$('*').each((index, element) => {
				const style = $(element).attr('style');
				if (style && style.includes('background-image')) {
					const match = style.match(/background-image:\s*url\(['"]?([^'"]+)['"]?\)/);
					if (match) {
						const absoluteUrl = this.resolveUrl(websiteUrl, match[1]);
						images.push({
							url: absoluteUrl,
							alt: 'Background image',
							width: null,
							height: null,
							class: 'background-image',
							priority: 0.3
						});
					}
				}
			});

			return this.categorizeImages(images);

		} catch (error) {
			console.error('Error in scrapeWithAxios:', error);
			return { mainBanner: null, thumbnail: null, allImages: [] };
		}
	}

	/**
	 * Scrape images using Puppeteer (for JavaScript-heavy sites)
	 * @param {string} websiteUrl - Website URL
	 * @returns {Promise<Object>} Scraped images
	 */
	async scrapeWithPuppeteer(websiteUrl) {
		let browser;
		try {
			browser = await puppeteer.launch({
				headless: true,
				args: [
					'--no-sandbox',
					'--disable-setuid-sandbox',
					'--disable-dev-shm-usage',
					'--disable-accelerated-2d-canvas',
					'--no-first-run',
					'--no-zygote',
					'--disable-gpu'
				]
			});

			const page = await browser.newPage();
			await page.setUserAgent(this.userAgent);
			await page.setViewport({ width: 1920, height: 1080 });

			// Set up image collection
			const images = [];
			
			page.on('response', async (response) => {
				const url = response.url();
				const contentType = response.headers()['content-type'];
				
				if (contentType && contentType.startsWith('image/')) {
					const status = response.status();
					if (status >= 200 && status < 300) {
						images.push({
							url: url,
							alt: '',
							width: null,
							height: null,
							class: 'puppeteer-found',
							priority: 0.5
						});
					}
				}
			});

			await page.goto(websiteUrl, { 
				waitUntil: 'networkidle2',
				timeout: this.timeout 
			});

			// Wait a bit for images to load
			await page.waitForTimeout(3000);

			// Extract images from DOM
			const domImages = await page.evaluate(() => {
				const images = [];
				const imgElements = document.querySelectorAll('img');
				
				imgElements.forEach(img => {
					if (img.src) {
						images.push({
							url: img.src,
							alt: img.alt || '',
							width: img.naturalWidth || img.width,
							height: img.naturalHeight || img.height,
							class: img.className || '',
							priority: 0.7
						});
					}
				});

				return images;
			});

			images.push(...domImages);

			return this.categorizeImages(images);

		} catch (error) {
			console.error('Error in scrapeWithPuppeteer:', error);
			return { mainBanner: null, thumbnail: null, allImages: [] };
		} finally {
			if (browser) {
				await browser.close();
			}
		}
	}

	/**
	 * Categorize images into banner and thumbnail
	 * @param {Array} images - Array of image objects
	 * @returns {Object} Categorized images
	 */
	categorizeImages(images) {
		// Sort by priority
		const sortedImages = images.sort((a, b) => (b.priority || 0) - (a.priority || 0));

		let mainBanner = null;
		let thumbnail = null;

		console.log(`🔍 Categorizing ${images.length} images...`);

		// Find main banner (wide image, high priority, or hero images)
		for (const img of sortedImages) {
			if (!mainBanner && this.isBannerImage(img)) {
				console.log(`✅ Selected banner: ${img.url} (priority: ${img.priority})`);
				mainBanner = {
					url: img.url,
					size: this.getImageSize(img),
					purpose: 'marketplace_listing',
					source: 'web_scraping',
					scrapedAt: new Date().toISOString()
				};
				break;
			}
		}

		// Find thumbnail (logo, square-ish image, or high priority)
		for (const img of sortedImages) {
			if (!thumbnail && this.isThumbnailImage(img)) {
				console.log(`✅ Selected thumbnail: ${img.url} (priority: ${img.priority})`);
				thumbnail = {
					url: img.url,
					size: this.getImageSize(img),
					purpose: 'app_icon',
					source: 'web_scraping',
					scrapedAt: new Date().toISOString()
				};
				break;
			}
		}

		console.log(`📊 Results: Banner=${!!mainBanner}, Thumbnail=${!!thumbnail}`);

		return {
			mainBanner,
			thumbnail,
			allImages: sortedImages
		};
	}

	/**
	 * Filter and categorize images (including logos and all images)
	 * @param {Object} images - Images object
	 * @param {string} companyName - Company name for context
	 * @returns {Object} Filtered images with logos
	 */
	filterImages(images, companyName) {
		const filtered = {
			mainBanner: images.mainBanner,
			thumbnail: images.thumbnail,
			logo: null,
			allImages: [],
			logos: [],
			banners: [],
			icons: []
		};

		// Process all images and categorize them
		if (images.allImages) {
			images.allImages.forEach(img => {
				// Skip only very small images (less than 50px)
				if (img.width && img.width < 50) return;
				if (img.height && img.height < 50) return;

				// Skip only obvious non-content images
				const skipPatterns = [
					/loading/i, /spinner/i, /placeholder/i,
					/arrow/i, /chevron/i, /triangle/i
				];

				const alt = (img.alt || '').toLowerCase();
				const url = (img.url || '').toLowerCase();
				const classList = (img.class || '').toLowerCase();

				// Skip only loading/placeholder images
				if (skipPatterns.some(pattern => 
					pattern.test(alt) || pattern.test(url) || pattern.test(classList)
				)) {
					return;
				}

				// Categorize images
				const imageType = this.categorizeImage(img, companyName);
				img.type = imageType;

				// Add to appropriate category
				filtered.allImages.push(img);

				if (imageType === 'logo') {
					filtered.logos.push(img);
					// Set the best logo as the main logo
					if (!filtered.logo || img.priority > filtered.logo.priority) {
						filtered.logo = img;
					}
				} else if (imageType === 'banner') {
					filtered.banners.push(img);
				} else if (imageType === 'icon') {
					filtered.icons.push(img);
				}
			});

			// Sort by priority
			filtered.allImages.sort((a, b) => (b.priority || 0) - (a.priority || 0));
			filtered.logos.sort((a, b) => (b.priority || 0) - (a.priority || 0));
			filtered.banners.sort((a, b) => (b.priority || 0) - (a.priority || 0));
			filtered.icons.sort((a, b) => (b.priority || 0) - (a.priority || 0));
		}

		return filtered;
	}

	/**
	 * Categorize image type (logo, banner, icon, etc.)
	 * @param {Object} img - Image object
	 * @param {string} companyName - Company name for context
	 * @returns {string} Image type
	 */
	categorizeImage(img, companyName) {
		const alt = (img.alt || '').toLowerCase();
		const url = (img.url || '').toLowerCase();
		const classList = (img.class || '').toLowerCase();
		const width = img.width || 0;
		const height = img.height || 0;
		const aspectRatio = width / height;

		// Logo detection - high priority
		const logoTerms = ['logo', 'brand', 'symbol', 'mark', 'wordmark', 'logotype'];
		const hasLogoTerms = logoTerms.some(term => 
			alt.includes(term) || url.includes(term) || classList.includes(term)
		);

		// Company name in alt text or URL
		const companyNameLower = (companyName || '').toLowerCase();
		const hasCompanyName = companyNameLower && (
			alt.includes(companyNameLower) || 
			url.includes(companyNameLower) ||
			alt.includes(companyNameLower.split(' ')[0]) // First word of company name
		);

		// Logo characteristics
		const isSquareish = aspectRatio >= 0.8 && aspectRatio <= 1.5;
		const isSmallToMedium = width > 50 && width < 500 && height > 50 && height < 500;

		if (hasLogoTerms || hasCompanyName || (isSquareish && isSmallToMedium)) {
			return 'logo';
		}

		// Banner detection
		const bannerTerms = ['banner', 'hero', 'header', 'main', 'featured', 'showcase', 'headline', 'promo'];
		const hasBannerTerms = bannerTerms.some(term => 
			alt.includes(term) || url.includes(term) || classList.includes(term)
		);

		const isWide = aspectRatio > 1.5;
		const isLarge = width > 400 && height > 200;

		if (hasBannerTerms || (isWide && isLarge)) {
			return 'banner';
		}

		// Icon detection
		const iconTerms = ['icon', 'avatar', 'profile', 'social', 'share', 'button'];
		const hasIconTerms = iconTerms.some(term => 
			alt.includes(term) || url.includes(term) || classList.includes(term)
		);

		const isSmall = width < 200 && height < 200;

		if (hasIconTerms || isSmall) {
			return 'icon';
		}

		// Default to content
		return 'content';
	}

	/**
	 * Check if image is suitable as banner
	 * @param {Object} img - Image object
	 * @returns {boolean} Is banner image
	 */
	isBannerImage(img) {
		const width = img.width || 0;
		const height = img.height || 0;
		const aspectRatio = width / height;
		const alt = (img.alt || '').toLowerCase();
		const url = (img.url || '').toLowerCase();
		const classList = (img.class || '').toLowerCase();

		// Check for hero/banner keywords in alt text, URL, or class
		const bannerKeywords = ['hero', 'banner', 'headline', 'main', 'featured', 'showcase', 'promo'];
		const hasBannerKeywords = bannerKeywords.some(keyword => 
			alt.includes(keyword) || url.includes(keyword) || classList.includes(keyword)
		);

		// If it has banner keywords, it's likely a banner regardless of size
		if (hasBannerKeywords) {
			console.log(`🎯 Banner candidate (keywords): ${img.url}`);
			return true;
		}

		// Traditional banner criteria: wide aspect ratio and reasonable size
		if (width > 0 && height > 0) {
			const isWide = aspectRatio > 1.5;
			const isLarge = width > 400 && height > 200;
			
			if (isWide && isLarge) {
				console.log(`🎯 Banner candidate (size): ${img.url} (${width}x${height})`);
				return true;
			}
		}

		// If no size info but URL suggests it's a banner image
		if (url.includes('headline') || url.includes('hero') || url.includes('banner')) {
			console.log(`🎯 Banner candidate (URL): ${img.url}`);
			return true;
		}

		return false;
	}

	/**
	 * Check if image is suitable as thumbnail
	 * @param {Object} img - Image object
	 * @returns {boolean} Is thumbnail image
	 */
	isThumbnailImage(img) {
		const width = img.width || 0;
		const height = img.height || 0;
		const aspectRatio = width / height;
		const alt = (img.alt || '').toLowerCase();
		const url = (img.url || '').toLowerCase();
		const classList = (img.class || '').toLowerCase();

		// Check for logo/icon keywords in alt text, URL, or class
		const logoKeywords = ['logo', 'icon', 'brand', 'symbol', 'mark'];
		const hasLogoKeywords = logoKeywords.some(keyword => 
			alt.includes(keyword) || url.includes(keyword) || classList.includes(keyword)
		);

		// If it has logo keywords, it's likely a logo/thumbnail
		if (hasLogoKeywords) {
			console.log(`🎯 Thumbnail candidate (keywords): ${img.url}`);
			return true;
		}

		// Check if alt text contains company name or "logo"
		if (alt.includes('slack') || alt.includes('logo')) {
			console.log(`🎯 Thumbnail candidate (alt): ${img.url}`);
			return true;
		}

		// Traditional thumbnail criteria: roughly square and reasonably large
		if (width > 0 && height > 0) {
			const isSquare = aspectRatio >= 0.7 && aspectRatio <= 1.4;
			const isLarge = width > 100 && height > 100; // Lower threshold for logos
			
			if (isSquare && isLarge) {
				console.log(`🎯 Thumbnail candidate (size): ${img.url} (${width}x${height})`);
				return true;
			}
		}

		// If URL suggests it's a logo or icon
		if (url.includes('logo') || url.includes('icon') || url.includes('brand')) {
			console.log(`🎯 Thumbnail candidate (URL): ${img.url}`);
			return true;
		}

		return false;
	}

	/**
	 * Calculate image priority based on various factors (enhanced for logos)
	 * @param {string} alt - Alt text
	 * @param {string} classList - CSS classes
	 * @param {number} width - Image width
	 * @param {number} height - Image height
	 * @returns {number} Priority score (0-1)
	 */
	calculateImagePriority(alt, classList, width, height) {
		let priority = 0.5;
		const altLower = alt.toLowerCase();
		const classLower = classList.toLowerCase();

		// HIGHEST priority for logos and brand images
		const logoTerms = ['logo', 'brand', 'symbol', 'mark', 'wordmark', 'logotype'];
		if (logoTerms.some(term => altLower.includes(term) || classLower.includes(term))) {
			priority += 0.5; // Increased from 0.4
		}

		// High priority for company name in alt text
		const companyTerms = ['company', 'corp', 'inc', 'ltd', 'llc'];
		if (companyTerms.some(term => altLower.includes(term))) {
			priority += 0.3;
		}

		// High priority for banner/hero images
		const bannerTerms = ['banner', 'hero', 'header', 'main', 'featured', 'showcase', 'headline', 'promo'];
		if (bannerTerms.some(term => altLower.includes(term) || classLower.includes(term))) {
			priority += 0.3;
		}

		// Medium priority for generic icons
		if (classLower.includes('icon') || altLower.includes('icon')) {
			priority += 0.2;
		}

		// Boost priority for appropriate logo sizes (square-ish and medium size)
		if (width && height) {
			const aspectRatio = width / height;
			const area = width * height;
			
			// Logo characteristics: square-ish and medium size
			if (aspectRatio >= 0.8 && aspectRatio <= 1.5 && area > 2500 && area < 250000) {
				priority += 0.3;
			}
			
			// Banner characteristics: wide and large
			if (aspectRatio > 1.5 && area > 100000) {
				priority += 0.2;
			}
			
			// General size boost
			if (area > 500000) priority += 0.2; // > 500k pixels
			else if (area > 100000) priority += 0.1; // > 100k pixels
		}

		// Boost priority for good aspect ratios
		if (width && height) {
			const aspectRatio = width / height;
			if (aspectRatio > 1.5) priority += 0.2; // Wide images (banner)
			else if (aspectRatio >= 0.8 && aspectRatio <= 1.2) priority += 0.2; // Square images (logo/thumbnail)
		}

		// Boost priority for images in header/nav areas
		const headerTerms = ['header', 'nav', 'navigation', 'top', 'menu'];
		if (headerTerms.some(term => classLower.includes(term))) {
			priority += 0.2;
		}

		return Math.min(priority, 1.0);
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

	/**
	 * Resolve relative URL to absolute URL
	 * @param {string} baseUrl - Base URL
	 * @param {string} relativeUrl - Relative URL
	 * @returns {string} Absolute URL
	 */
	resolveUrl(baseUrl, relativeUrl) {
		try {
			return new URL(relativeUrl, baseUrl).href;
		} catch (error) {
			return relativeUrl;
		}
	}

	/**
	 * Validate if URL is accessible
	 * @param {string} url - Image URL
	 * @returns {Promise<boolean>} Is accessible
	 */
	async validateImageUrl(url) {
		try {
			const response = await axios.head(url, {
				timeout: 10000,
				headers: { 'User-Agent': this.userAgent }
			});
			return response.status === 200;
		} catch (error) {
			return false;
		}
	}

	/**
	 * Scrape pricing page for pricing information
	 * @param {string} url - Pricing page URL
	 * @returns {Promise<Object>} Pricing data
	 */
	async scrapePricingPage(url) {
		try {
			const response = await axios.get(url, {
				headers: { 'User-Agent': this.userAgent },
				timeout: this.timeout,
				maxRedirects: 5
			});

			const $ = cheerio.load(response.data);
			const pricingData = {
				plans: [],
				pricingModel: null,
				currency: null,
				freeTrial: null,
				customPricing: false
			};

			// Extract pricing plans
			$('[class*="plan"], [class*="pricing"], [class*="tier"]').each((index, element) => {
				const planElement = $(element);
				const planName = planElement.find('h1, h2, h3, h4, [class*="name"], [class*="title"]').first().text().trim();
				const priceElement = planElement.find('[class*="price"], [class*="cost"], [class*="amount"]').first();
				const price = priceElement.text().trim();
				
				if (planName && price) {
					pricingData.plans.push({
						name: planName,
						price: price,
						features: this.extractPlanFeatures(planElement)
					});
				}
			});

			// Extract pricing model
			if (url.includes('/pricing') || url.includes('/price') || url.includes('/plan')) {
				pricingData.pricingModel = 'subscription';
			}

			// Extract currency
			const priceText = $('body').text();
			if (priceText.includes('$')) pricingData.currency = 'USD';
			else if (priceText.includes('€')) pricingData.currency = 'EUR';
			else if (priceText.includes('£')) pricingData.currency = 'GBP';

			// Check for free trial
			if (priceText.toLowerCase().includes('free trial') || priceText.toLowerCase().includes('trial')) {
				pricingData.freeTrial = true;
			}

			return pricingData;
		} catch (error) {
			console.error(`Error scraping pricing page ${url}:`, error);
			return null;
		}
	}

	/**
	 * Scrape about page for company information
	 * @param {string} url - About page URL
	 * @returns {Promise<Object>} About data
	 */
	async scrapeAboutPage(url) {
		try {
			const response = await axios.get(url, {
				headers: { 'User-Agent': this.userAgent },
				timeout: this.timeout,
				maxRedirects: 5
			});

			const $ = cheerio.load(response.data);
			const aboutData = {
				description: '',
				shortDescription: '',
				companyInfo: '',
				mission: '',
				team: '',
				history: ''
			};

			// Extract shortDescription from various sources
			aboutData.shortDescription = this.extractShortDescription($);

			// Extract main description
			const descriptionSelectors = [
				'[class*="description"]',
				'[class*="about"]',
				'[class*="intro"]',
				'[class*="overview"]',
				'p'
			];

			for (const selector of descriptionSelectors) {
				const text = $(selector).first().text().trim();
				if (text && text.length > 50) {
					aboutData.description = text;
					break;
				}
			}

			// Extract company info
			$('h1, h2, h3').each((index, element) => {
				const heading = $(element).text().trim();
				if (heading.toLowerCase().includes('about') || 
					heading.toLowerCase().includes('company') ||
					heading.toLowerCase().includes('mission')) {
					const nextText = $(element).next('p').text().trim();
					if (nextText) {
						aboutData.companyInfo = nextText;
					}
				}
			});

			return aboutData;
		} catch (error) {
			console.error(`Error scraping about page ${url}:`, error);
			return null;
		}
	}

	/**
	 * Scrape features page for product features
	 * @param {string} url - Features page URL
	 * @returns {Promise<Object>} Features data
	 */
	async scrapeFeaturesPage(url) {
		try {
			const response = await axios.get(url, {
				headers: { 'User-Agent': this.userAgent },
				timeout: this.timeout,
				maxRedirects: 5
			});

			const $ = cheerio.load(response.data);
			const featuresData = {
				features: [],
				benefits: [],
				capabilities: []
			};

			// Extract features
			$('[class*="feature"], [class*="benefit"], [class*="capability"]').each((index, element) => {
				const featureElement = $(element);
				const featureText = featureElement.text().trim();
				if (featureText && featureText.length > 10 && featureText.length < 200) {
					featuresData.features.push(featureText);
				}
			});

			// Extract from lists
			$('ul li, ol li').each((index, element) => {
				const listItem = $(element).text().trim();
				if (listItem && listItem.length > 10 && listItem.length < 200) {
					featuresData.features.push(listItem);
				}
			});

			// Remove duplicates
			featuresData.features = [...new Set(featuresData.features)];

			return featuresData;
		} catch (error) {
			console.error(`Error scraping features page ${url}:`, error);
			return null;
		}
	}

	/**
	 * Extract plan features from a plan element
	 * @param {Object} planElement - jQuery element for the plan
	 * @returns {Array} Array of features
	 */
	extractPlanFeatures(planElement) {
		const features = [];
		planElement.find('li, [class*="feature"], [class*="benefit"]').each((index, element) => {
			const feature = $(element).text().trim();
			if (feature && feature.length > 5) {
				features.push(feature);
			}
		});
		return features;
	}

	/**
	 * Check if pricing data is valid
	 * @param {Object} data - Pricing data
	 * @returns {boolean} Is valid
	 */
	hasValidPricingData(data) {
		return data && (data.plans.length > 0 || data.pricingModel || data.currency);
	}

	/**
	 * Check if about data is valid
	 * @param {Object} data - About data
	 * @returns {boolean} Is valid
	 */
	hasValidAboutData(data) {
		return data && (data.description || data.companyInfo || data.mission);
	}

	/**
	 * Check if features data is valid
	 * @param {Object} data - Features data
	 * @returns {boolean} Is valid
	 */
	hasValidFeaturesData(data) {
		return data && data.features && data.features.length > 0;
	}

	/**
	 * Extract short description from HTML content
	 * @param {Object} $ - Cheerio instance
	 * @returns {string} Short description
	 */
	extractShortDescription($) {
		// Priority order for short description extraction
		const selectors = [
			// Meta descriptions
			'meta[name="description"]',
			'meta[property="og:description"]',
			'meta[name="twitter:description"]',
			
			// Common short description selectors
			'[class*="tagline"]',
			'[class*="subtitle"]',
			'[class*="lead"]',
			'[class*="intro"]',
			'[class*="summary"]',
			'[class*="short-description"]',
			'[class*="hero"] p',
			'[class*="banner"] p',
			'[class*="headline"] + p',
			
			// Headings that might contain short descriptions
			'h1 + p',
			'h2 + p',
			'[class*="hero"] h1 + p',
			'[class*="banner"] h1 + p',
			
			// First paragraph in main content
			'main p:first',
			'[role="main"] p:first',
			'.main p:first',
			'#main p:first',
			
			// Generic first paragraph
			'p:first'
		];

		for (const selector of selectors) {
			const element = $(selector).first();
			if (element.length) {
				let text = '';
				
				// Handle meta tags differently
				if (selector.includes('meta')) {
					text = element.attr('content') || '';
				} else {
					text = element.text().trim();
				}
				
				// Clean and validate the text
				if (text && this.isValidShortDescription(text)) {
					console.log(`✅ Found shortDescription with selector: ${selector}`);
					return this.cleanShortDescription(text);
				}
			}
		}

		console.log('⚠️ No shortDescription found in scraped content');
		return '';
	}

	/**
	 * Check if text is a valid short description
	 * @param {string} text - Text to validate
	 * @returns {boolean} Is valid
	 */
	isValidShortDescription(text) {
		if (!text || typeof text !== 'string') return false;
		
		const cleanText = text.trim();
		
		// Must be between 20 and 500 characters
		if (cleanText.length < 20 || cleanText.length > 500) return false;
		
		// Must not be just a single word
		if (cleanText.split(' ').length < 3) return false;
		
		// Must not be just numbers or special characters
		if (!/[a-zA-Z]/.test(cleanText)) return false;
		
		// Must not be common navigation text
		const navTexts = [
			'home', 'about', 'contact', 'login', 'sign up', 'menu',
			'search', 'cart', 'checkout', 'privacy', 'terms', 'cookies'
		];
		
		const lowerText = cleanText.toLowerCase();
		if (navTexts.some(nav => lowerText.includes(nav) && cleanText.length < 50)) {
			return false;
		}
		
		return true;
	}

	/**
	 * Clean and format short description
	 * @param {string} text - Raw text
	 * @returns {string} Cleaned text
	 */
	cleanShortDescription(text) {
		return text
			.trim()
			.replace(/\s+/g, ' ') // Replace multiple spaces with single space
			.replace(/\n+/g, ' ') // Replace newlines with spaces
			.replace(/[^\w\s.,!?\-]/g, '') // Remove special characters except basic punctuation
			.substring(0, 300); // Limit to 300 characters
	}
}

module.exports = new WebScraperService();