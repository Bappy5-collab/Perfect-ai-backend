const { openai } = require('./openaiClient');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { v4: uuidv4 } = require('uuid');
const { STORAGE } = require('@config/keys');
const WebScraperService = require('./webScraperService');

// Initialize S3 client using consistent configuration
const s3Client = new S3Client({
	endpoint: `https://${STORAGE.ENDPOINT}`,
	region: STORAGE.REGION,
	credentials: {
		accessKeyId: STORAGE.ACCESS_KEY,
		secretAccessKey: STORAGE.SECRET_KEY,
	},
});

class ImageService {
	constructor() {
		this.bucketName = STORAGE.BUCKET_NAME;
	}

	/**
	 * Generate marketing images for a product
	 * @param {Object} extractedData - Extracted product data
	 * @param {Object} categorization - Product categorization
	 * @returns {Promise<Object>} Generated images with URLs
	 */
	async generateImages(extractedData, categorization) {
		try {
			const productName = extractedData?.productInfo?.productName || 'Your Product';
			const companyName = extractedData?.productInfo?.companyName || 'Your Company';
			const website = extractedData?.productInfo?.website;
			const tagline = extractedData?.marketing?.tagline || extractedData?.productInfo?.shortDescription || '';
			const mainCategory = categorization?.mainCategory || 'Software';
			const subCategory = categorization?.subCategory || '';

			console.log(`🎨 Starting image generation for: ${productName} by ${companyName}`);

			// Step 1: Try to scrape images from website
			let scrapedImages = null;
			if (website) {
				console.log('🔍 Step 1: Attempting to scrape images from website...');
				scrapedImages = await WebScraperService.extractImages(website, companyName);
				console.log(`📸 Scraped ${scrapedImages.allImages?.length || 0} images from website`);
			}

			// Step 2: Determine what images we have and what we need to generate
			const result = {
				mainBanner: null,
				thumbnail: null,
				generatedAt: new Date().toISOString(),
				source: 'mixed',
				allImages: scrapedImages?.allImages || []
			};

			// Check if we have good scraped images
			const hasGoodBanner = scrapedImages?.mainBanner?.url;
			const hasGoodThumbnail = scrapedImages?.thumbnail?.url;

			// Step 3: Use scraped images or generate fallbacks
			if (hasGoodBanner) {
				console.log('✅ Using scraped banner image');
				result.mainBanner = {
					...scrapedImages.mainBanner,
					source: 'web_scraping'
				};
			} else {
				console.log('🎨 Generating banner image with AI...');
				result.mainBanner = await this.generateBannerImageWithAI(productName, companyName, tagline, mainCategory, subCategory);
			}

			if (hasGoodThumbnail) {
				console.log('✅ Using scraped thumbnail image');
				result.thumbnail = {
					...scrapedImages.thumbnail,
					source: 'web_scraping'
				};
			} else {
				console.log('🎨 Generating thumbnail image with AI...');
				result.thumbnail = await this.generateThumbnailImageWithAI(productName, companyName, mainCategory);
			}

			// Determine final source
			if (hasGoodBanner && hasGoodThumbnail) {
				result.source = 'web_scraping';
			} else if (!hasGoodBanner && !hasGoodThumbnail) {
				result.source = 'ai_generated';
			} else {
				result.source = 'mixed';
			}

			console.log(`✅ Image generation completed. Source: ${result.source}`);
			return result;

		} catch (error) {
			console.error('Error generating images:', error);
			// Return empty images instead of throwing error
			return {
				mainBanner: {
					url: null,
					size: '1792x1024',
					purpose: 'marketplace_listing',
					generatedAt: new Date().toISOString(),
					source: 'ai_generated',
					error: error.message
				},
				thumbnail: {
					url: null,
					size: '1024x1024',
					purpose: 'app_icon',
					generatedAt: new Date().toISOString(),
					source: 'ai_generated',
					error: error.message
				},
				generatedAt: new Date().toISOString(),
				source: 'ai_generated'
			};
		}
	}

	/**
	 * Generate banner image using OpenAI with S3 upload
	 * @param {string} productName - Product name
	 * @param {string} companyName - Company name
	 * @param {string} tagline - Product tagline
	 * @param {string} mainCategory - Main category
	 * @param {string} subCategory - Sub category
	 * @returns {Promise<Object>} Image object with URL
	 */
	async generateBannerImageWithAI(productName, companyName, tagline, mainCategory, subCategory) {
		try {
			// Check if S3 is configured
			if (!this.bucketName || !STORAGE.ENDPOINT) {
				console.log('⚠️  S3 not configured, skipping AI image generation');
				return {
					url: null,
					size: '1792x1024',
					purpose: 'marketplace_listing',
					source: 'ai_generated',
					generatedAt: new Date().toISOString(),
					note: 'S3 not configured'
				};
			}

			const imageBuffer = await this.generateBannerImageBuffer(productName, companyName, tagline, mainCategory, subCategory);
			const url = await this.uploadToS3(imageBuffer, 'banner');

			return {
				url: url,
				size: '1792x1024',
				purpose: 'marketplace_listing',
				source: 'ai_generated',
				generatedAt: new Date().toISOString()
			};

		} catch (error) {
			console.error('Error generating banner image with AI:', error);
			return {
				url: null,
				size: '1792x1024',
				purpose: 'marketplace_listing',
				source: 'ai_generated',
				generatedAt: new Date().toISOString(),
				error: error.message
			};
		}
	}

	/**
	 * Generate banner image buffer using OpenAI
	 * @param {string} productName - Product name
	 * @param {string} companyName - Company name
	 * @param {string} tagline - Product tagline
	 * @param {string} mainCategory - Main category
	 * @param {string} subCategory - Sub category
	 * @returns {Promise<Buffer>} Image buffer
	 */
	async generateBannerImageBuffer(productName, companyName, tagline, mainCategory, subCategory) {
		const prompt = [
			`Create a premium SaaS marketing banner (16:9 aspect ratio, 1792x1024 pixels).`,
			`Product: "${productName}" by ${companyName}`,
			`Tagline: "${tagline}"`,
			`Category: ${mainCategory}${subCategory ? ` - ${subCategory}` : ''}`,
			`Style: Modern, clean tech aesthetic with abstract geometric shapes and subtle gradients`,
			`Color scheme: Professional blues, purples, or greens with white accents`,
			`No people, no photorealistic scenes, no text overlays`,
			`Include tasteful space for title and subtitle text`,
			`Corner watermark (non-intrusive): "Perfect-AI Marketplace"`,
			`High quality, professional appearance suitable for software marketplace`
		].join('\n');

		const response = await openai.images.generate({
			model: "dall-e-3",
			prompt: prompt,
			size: "1792x1024",
			quality: "standard",
			n: 1
		});

		// Download image from URL
		const imageUrl = response.data[0].url;
		const imageResponse = await fetch(imageUrl);
		return Buffer.from(await imageResponse.arrayBuffer());
	}

	/**
	 * Generate thumbnail/icon image using OpenAI with S3 upload
	 * @param {string} productName - Product name
	 * @param {string} companyName - Company name
	 * @param {string} mainCategory - Main category
	 * @returns {Promise<Object>} Image object with URL
	 */
	async generateThumbnailImageWithAI(productName, companyName, mainCategory) {
		try {
			// Check if S3 is configured
			if (!this.bucketName || !STORAGE.ENDPOINT) {
				console.log('⚠️  S3 not configured, skipping AI image generation');
				return {
					url: null,
					size: '1024x1024',
					purpose: 'app_icon',
					source: 'ai_generated',
					generatedAt: new Date().toISOString(),
					note: 'S3 not configured'
				};
			}

			const imageBuffer = await this.generateThumbnailImageBuffer(productName, companyName, mainCategory);
			const url = await this.uploadToS3(imageBuffer, 'thumbnail');

			return {
				url: url,
				size: '1024x1024',
				purpose: 'app_icon',
				source: 'ai_generated',
				generatedAt: new Date().toISOString()
			};

		} catch (error) {
			console.error('Error generating thumbnail image with AI:', error);
			return {
				url: null,
				size: '1024x1024',
				purpose: 'app_icon',
				source: 'ai_generated',
				generatedAt: new Date().toISOString(),
				error: error.message
			};
		}
	}

	/**
	 * Generate thumbnail/icon image buffer using OpenAI
	 * @param {string} productName - Product name
	 * @param {string} companyName - Company name
	 * @param {string} mainCategory - Main category
	 * @returns {Promise<Buffer>} Image buffer
	 */
	async generateThumbnailImageBuffer(productName, companyName, mainCategory) {
		const prompt = [
			`Create a minimal, modern square app icon (1024x1024 pixels).`,
			`For: "${productName}" by ${companyName}`,
			`Category: ${mainCategory}`,
			`Style: Abstract geometric design or stylized initial/logo`,
			`Clean, simple design with gradient background`,
			`No text, no people, no complex scenes`,
			`Professional appearance suitable for app store`,
			`High contrast, recognizable at small sizes`
		].join('\n');

		const response = await openai.images.generate({
			model: "dall-e-3",
			prompt: prompt,
			size: "1024x1024",
			quality: "standard",
			n: 1
		});

		// Download image from URL
		const imageUrl = response.data[0].url;
		const imageResponse = await fetch(imageUrl);
		return Buffer.from(await imageResponse.arrayBuffer());
	}

	/**
	 * Upload image to S3
	 * @param {Buffer} imageBuffer - Image buffer
	 * @param {string} type - Image type (banner, thumbnail)
	 * @returns {Promise<string>} S3 URL
	 */
	async uploadToS3(imageBuffer, type) {
		try {
			const key = `ai-generated/${type}/${uuidv4()}.png`;
			
			const command = new PutObjectCommand({
				Bucket: this.bucketName,
				Key: key,
				Body: imageBuffer,
				ContentType: 'image/png',
				ACL: 'public-read'
			});

			await s3Client.send(command);
			
			return `https://${this.bucketName}.${STORAGE.ENDPOINT_CDN}/${key}`;

		} catch (error) {
			console.error('Error uploading to S3:', error);
			throw new Error(`S3 upload failed: ${error.message}`);
		}
	}

	/**
	 * Generate multiple image variations
	 * @param {Object} extractedData - Extracted product data
	 * @param {Object} categorization - Product categorization
	 * @param {number} count - Number of variations to generate
	 * @returns {Promise<Array>} Array of image variations
	 */
	async generateImageVariations(extractedData, categorization, count = 3) {
		const variations = [];
		
		for (let i = 0; i < count; i++) {
			try {
				const variation = await this.generateImages(extractedData, categorization);
				variations.push({
					...variation,
					variation: i + 1
				});
			} catch (error) {
				console.error(`Error generating variation ${i + 1}:`, error);
				// Continue with other variations
			}
		}

		return variations;
	}

	/**
	 * Delete images from S3
	 * @param {Array} imageUrls - Array of image URLs to delete
	 * @returns {Promise<boolean>} Success status
	 */
	async deleteImages(imageUrls) {
		try {
			const deletePromises = imageUrls.map(url => {
				const key = this.extractKeyFromUrl(url);
				if (!key) return Promise.resolve();

				const command = new DeleteObjectCommand({
					Bucket: this.bucketName,
					Key: key
				});

				return s3Client.send(command);
			});

			await Promise.all(deletePromises);
			return true;

		} catch (error) {
			console.error('Error deleting images:', error);
			return false;
		}
	}

	/**
	 * Extract S3 key from URL
	 * @param {string} url - S3 URL
	 * @returns {string|null} S3 key
	 */
	extractKeyFromUrl(url) {
		try {
			const urlObj = new URL(url);
			return urlObj.pathname.substring(1); // Remove leading slash
		} catch (error) {
			return null;
		}
	}
}

module.exports = new ImageService();
