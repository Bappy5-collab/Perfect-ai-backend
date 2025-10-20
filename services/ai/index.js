// AI Services Index
const ExtractService = require('./extractService');
const CategorizeService = require('./categorizeService');
const ImageService = require('./imageService');
const TaxonomyService = require('./taxonomy');
const WebScraperService = require('./webScraperService');
const { openai } = require('./openaiClient');

module.exports = {
	ExtractService,
	CategorizeService,
	ImageService,
	TaxonomyService,
	WebScraperService,
	openai
};
