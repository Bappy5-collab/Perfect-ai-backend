const { sendResponse, sendResponseMsg, generateUniqueSlug } = require('@utils/common');
const { academyService } = require('@services');
const AcademyModel = require('@models/academy');

// Helper function to convert Date objects to ISO strings recursively
const convertDatesToStrings = (obj) => {
	if (obj === null || obj === undefined) return obj;
	
	if (obj instanceof Date) {
		return obj.toISOString();
	}
	
	if (Array.isArray(obj)) {
		return obj.map(item => convertDatesToStrings(item));
	}
	
	if (typeof obj === 'object') {
		const converted = {};
		for (const [key, value] of Object.entries(obj)) {
			converted[key] = convertDatesToStrings(value);
		}
		return converted;
	}
	
	return obj;
};

const listAll = async (req, res, next) => {
	try {
		let { status, category, limit, page } = req.query;

		limit = parseInt(limit) || 50;
		page = parseInt(page) || 1;

		const { data, pagination } = await academyService.getAll({ status, category, limit, page });
		return sendResponse(res, { data, pagination });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const listAcademyTypes = async (req, res, next) => {
	try {
		return sendResponse(res, { data: ['course', 'tutorial', 'guide', 'general'] });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const uploadImage = async (req, res, next) => {
	try {
		if (!req.file) {
			return sendResponseMsg(res, 'No file uploaded', false, 400);
		}
		return sendResponse(res, {
			message: 'File uploaded successfully',
			file: {
				url: req.file.location,
				key: req.file.key,
			},
		});
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const createAcademy = async (req, res, next) => {
	try {
		// Debug: Log the original request body
		console.log('Original request body:', JSON.stringify(req.body, null, 2));
		
		// Check for Date objects in the request body
		const checkForDates = (obj, path = '') => {
			if (obj === null || obj === undefined) return;
			if (obj instanceof Date) {
				console.log(`Found Date object at path: ${path}`, obj);
			}
			if (Array.isArray(obj)) {
				obj.forEach((item, index) => checkForDates(item, `${path}[${index}]`));
			}
			if (typeof obj === 'object') {
				Object.entries(obj).forEach(([key, value]) => {
					checkForDates(value, path ? `${path}.${key}` : key);
				});
			}
		};
		
		checkForDates(req.body);
		
		// First, convert any Date objects in the entire request body
		const sanitizedBody = convertDatesToStrings(req.body);
		console.log('Sanitized request body:', JSON.stringify(sanitizedBody, null, 2));
		
		// Start with all sanitized request body data to allow dynamic fields
		const data = { ...sanitizedBody };

		// Debug: Log the extracted data
		console.log('Extracted data before processing:', JSON.stringify(data, null, 2));

		// Convert any Date objects to ISO strings
		if (data.publishDate instanceof Date) {
			data.publishDate = data.publishDate.toISOString();
		}

		if (!data.publishDate && data.status !== 'scheduled') data.publishDate = new Date().toISOString();

		// create slug from title
		data.slug = await generateUniqueSlug(data.title, AcademyModel);
		data.author = req.user.id;

		if (Array.isArray(data.tags)) {
		    data.tags = data.tags.map(tag => tag.trim().toLowerCase());
		}
		
		// Convert all Date objects in the data to strings
		const processedData = convertDatesToStrings(data);
		
		// Debug: Log the data being sent to DynamoDB
		console.log('Data being sent to DynamoDB:', JSON.stringify(processedData, null, 2));
		
		const academy = await academyService.createAcademy(processedData);
		return sendResponse(res, { data: academy });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const getAcademyDetails = async (req, res, next) => {
	try {
		const { id } = req.params;

		const academyExists = await academyService.getAcademyById(id, '-createdAt -updatedAt -__v -likes -views -slug');

		if (!academyExists) {
			return sendResponseMsg(res, 'Academy item not found', false, 404);
		}

		return sendResponse(res, { data: academyExists });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const updateAcademy = async (req, res, next) => {
	try {
		const { id } = req.params;

		const academyExists = await academyService.getAcademyById(id, 'title');

		if (!academyExists) {
			return sendResponseMsg(res, 'Academy item not found', false, 404);
		}

		// Include all fields from request body to allow dynamic fields
		const data = { ...req.body };

		if (!data.publishDate && data.status !== 'scheduled') data.publishDate = new Date().toISOString();

		if(data.status !== 'scheduled') data.publishDate = new Date().toISOString();

		// console.log('academyExists.title', academyExists.title)
		// console.log('data.title', data.title)

		if(academyExists.title != data.title){

			data.slug = await generateUniqueSlug(data.title, AcademyModel)
		}

		if (Array.isArray(data.tags)) {
		    data.tags = data.tags.map(tag => tag.trim().toLowerCase());
		}

		// Convert all Date objects in the data to strings
		const processedData = convertDatesToStrings(data);

		const academy = await academyService.updateAcademy(id, processedData);
		return sendResponse(res, { data: academy });
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

const deleteAcademy = async (req, res, next) => {
	try {
		const { id } = req.params;

		const academyExists = await academyService.getAcademyById(id);

		if (!academyExists) {
			return sendResponseMsg(res, 'Academy item not found', false, 404);
		}

		await academyService.deleteAcademy(id);

		return sendResponseMsg(res, 'Academy item deleted successfully');
	} catch (error) {
		console.error(error.stack);
		return next(error);
	}
};

module.exports = {
	listAll,
	uploadImage,
	createAcademy,
	deleteAcademy,
	updateAcademy,
	listAcademyTypes,
	getAcademyDetails,
};
