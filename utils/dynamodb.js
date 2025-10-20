const { PutCommand, GetCommand, UpdateCommand, DeleteCommand, QueryCommand, ScanCommand } = require('@aws-sdk/lib-dynamodb');
const { docClient, TABLES } = require('../config/dynamodb');
const { v4: uuidv4 } = require('uuid');

/**
 * Create a new item in DynamoDB
 * @param {string} tableName - The table name
 * @param {object} item - The item to create
 * @returns {Promise<object>} The created item
 */
const createItem = async (tableName, item) => {
	const id = uuidv4();
	const timestamp = new Date().toISOString();
	
	// Helper function to convert Date objects to ISO strings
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
	
	// Convert any Date objects in the item to strings
	const sanitizedItem = convertDatesToStrings(item);
	
	const itemToCreate = {
		id,
		...sanitizedItem,
		createdAt: timestamp,
		updatedAt: timestamp,
	};

	// Debug: Log the item being sent to DynamoDB
	console.log('DynamoDB createItem - itemToCreate:', JSON.stringify(itemToCreate, null, 2));

	const command = new PutCommand({
		TableName: tableName,
		Item: itemToCreate,
	});

	await docClient.send(command);
	return itemToCreate;
};

/**
 * Get an item by ID from DynamoDB
 * @param {string} tableName - The table name
 * @param {string} id - The item ID
 * @returns {Promise<object|null>} The item or null if not found
 */
const getItemById = async (tableName, id) => {
	const command = new GetCommand({
		TableName: tableName,
		Key: { id },
	});

	const result = await docClient.send(command);
	return result.Item || null;
};

/**
 * Get an item by email using GSI
 * @param {string} tableName - The table name
 * @param {string} email - The email to search for
 * @returns {Promise<object|null>} The item or null if not found
 */
const getItemByEmail = async (tableName, email) => {
	const command = new QueryCommand({
		TableName: tableName,
		IndexName: 'email-index',
		KeyConditionExpression: 'email = :email',
		ExpressionAttributeValues: {
			':email': email,
		},
	});

	const result = await docClient.send(command);
	return result.Items?.[0] || null;
};

/**
 * Get an item by slug using GSI
 * @param {string} tableName - The table name
 * @param {string} slug - The slug to search for
 * @returns {Promise<object|null>} The item or null if not found
 */
const getItemBySlug = async (tableName, slug) => {
	const command = new QueryCommand({
		TableName: tableName,
		IndexName: 'slug-index',
		KeyConditionExpression: 'slug = :slug',
		ExpressionAttributeValues: {
			':slug': slug,
		},
	});

	const result = await docClient.send(command);
	return result.Items?.[0] || null;
};

/**
 * Update an item in DynamoDB
 * @param {string} tableName - The table name
 * @param {string} id - The item ID
 * @param {object} updates - The fields to update
 * @returns {Promise<object>} The updated item
 */
const updateItem = async (tableName, id, updates) => {
	const timestamp = new Date().toISOString();
	
	// Helper function to convert Date objects to ISO strings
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
	
	// Convert any Date objects in the updates to strings
	const sanitizedUpdates = convertDatesToStrings(updates);
	
	const updateExpression = [];
	const expressionAttributeNames = {};
	const expressionAttributeValues = {};

	// Build update expression
	Object.keys(sanitizedUpdates).forEach((key, index) => {
		if (sanitizedUpdates[key] !== undefined) {
			const attrName = `#attr${index}`;
			const attrValue = `:val${index}`;
			
			updateExpression.push(`${attrName} = ${attrValue}`);
			expressionAttributeNames[attrName] = key;
			expressionAttributeValues[attrValue] = sanitizedUpdates[key];
		}
	});

	// Always update updatedAt
	updateExpression.push('#updatedAt = :updatedAt');
	expressionAttributeNames['#updatedAt'] = 'updatedAt';
	expressionAttributeValues[':updatedAt'] = timestamp;

	const command = new UpdateCommand({
		TableName: tableName,
		Key: { id },
		UpdateExpression: `SET ${updateExpression.join(', ')}`,
		ExpressionAttributeNames: expressionAttributeNames,
		ExpressionAttributeValues: expressionAttributeValues,
		ReturnValues: 'ALL_NEW',
	});

	const result = await docClient.send(command);
	return result.Attributes;
};

/**
 * Delete an item from DynamoDB
 * @param {string} tableName - The table name
 * @param {string} id - The item ID
 * @returns {Promise<boolean>} True if deleted, false if not found
 */
const deleteItem = async (tableName, id) => {
	const command = new DeleteCommand({
		TableName: tableName,
		Key: { id },
	});

	await docClient.send(command);
	return true;
};

/**
 * Query items by a specific field using GSI
 * @param {string} tableName - The table name
 * @param {string} indexName - The GSI name
 * @param {string} keyName - The key field name
 * @param {string} keyValue - The key value
 * @param {object} options - Additional options (limit, filter, etc.)
 * @returns {Promise<Array>} Array of items
 */
const queryByField = async (tableName, indexName, keyName, keyValue, options = {}) => {
	const { limit, filterExpression, expressionAttributeValues = {}, expressionAttributeNames = {} } = options;
	
	// List of DynamoDB reserved keywords that need to be aliased
	const reservedKeywords = ['status', 'name', 'type', 'size', 'key', 'value', 'data', 'id', 'date', 'time', 'order', 'group', 'user', 'role', 'level', 'path', 'url', 'email', 'phone', 'address', 'city', 'state', 'country', 'zip', 'code', 'number', 'count', 'total', 'sum', 'avg', 'min', 'max', 'first', 'last', 'next', 'prev', 'current', 'new', 'old', 'active', 'inactive', 'enabled', 'disabled', 'public', 'private', 'admin', 'user', 'guest', 'member', 'owner', 'creator', 'author', 'editor', 'viewer', 'reader', 'writer', 'manager', 'director', 'supervisor', 'employee', 'customer', 'client', 'vendor', 'supplier', 'partner', 'contact', 'person', 'company', 'organization', 'team', 'group', 'department', 'division', 'unit', 'section', 'category', 'tag', 'label', 'title', 'description', 'content', 'text', 'message', 'comment', 'note', 'remark', 'remark', 'info', 'information', 'detail', 'details', 'summary', 'abstract', 'overview', 'introduction', 'conclusion', 'result', 'results', 'outcome', 'output', 'input', 'source', 'target', 'destination', 'origin', 'start', 'end', 'begin', 'finish', 'complete', 'done', 'ready', 'pending', 'waiting', 'processing', 'running', 'stopped', 'paused', 'cancelled', 'failed', 'error', 'success', 'warning', 'info', 'debug', 'trace', 'log', 'logs', 'history', 'version', 'versions', 'revision', 'revisions', 'change', 'changes', 'update', 'updates', 'modification', 'modifications', 'edit', 'edits', 'delete', 'deletes', 'remove', 'removes', 'add', 'adds', 'insert', 'inserts', 'create', 'creates', 'new', 'news', 'old', 'olds', 'recent', 'latest', 'current', 'previous', 'next', 'first', 'last', 'top', 'bottom', 'left', 'right', 'center', 'middle', 'front', 'back', 'up', 'down', 'high', 'low', 'big', 'small', 'large', 'tiny', 'huge', 'massive', 'mini', 'micro', 'macro', 'mega', 'giga', 'tera', 'peta', 'exa', 'zetta', 'yotta', 'kilo', 'milli', 'nano', 'pico', 'femto', 'atto', 'zepto', 'yocto'];
	
	// Create attribute name alias if keyName is a reserved keyword
	const attributeNameAlias = reservedKeywords.includes(keyName.toLowerCase()) ? `#${keyName}` : keyName;
	const finalExpressionAttributeNames = {
		...expressionAttributeNames,
		...(reservedKeywords.includes(keyName.toLowerCase()) ? { [`#${keyName}`]: keyName } : {})
	};
	
	const queryParams = {
		TableName: tableName,
		IndexName: indexName,
		KeyConditionExpression: `${attributeNameAlias} = :keyValue`,
		ExpressionAttributeValues: {
			':keyValue': keyValue,
			...expressionAttributeValues,
		},
	};

	// Add ExpressionAttributeNames if we have any
	if (Object.keys(finalExpressionAttributeNames).length > 0) {
		queryParams.ExpressionAttributeNames = finalExpressionAttributeNames;
	}

	if (limit) {
		queryParams.Limit = limit;
	}

	if (filterExpression) {
		queryParams.FilterExpression = filterExpression;
	}

	const command = new QueryCommand(queryParams);
	const result = await docClient.send(command);
	return result.Items || [];
};

/**
 * Scan all items from a table
 * @param {string} tableName - The table name
 * @param {object} options - Scan options (limit, filter, etc.)
 * @returns {Promise<Array>} Array of items
 */
const scanItems = async (tableName, options = {}) => {
	const { limit, filterExpression, expressionAttributeValues = {} } = options;
	
	const allItems = [];
	let lastEvaluatedKey = null;
	
	do {
		const scanParams = {
			TableName: tableName,
		};

		if (limit) {
			scanParams.Limit = limit;
		}

		if (filterExpression) {
			scanParams.FilterExpression = filterExpression;
			scanParams.ExpressionAttributeValues = expressionAttributeValues;
		}

		if (lastEvaluatedKey) {
			scanParams.ExclusiveStartKey = lastEvaluatedKey;
		}

		const command = new ScanCommand(scanParams);
		const result = await docClient.send(command);
		
		if (result.Items) {
			allItems.push(...result.Items);
		}
		
		lastEvaluatedKey = result.LastEvaluatedKey;
	} while (lastEvaluatedKey);
	
	return allItems;
};

/**
 * Find items by multiple conditions
 * @param {string} tableName - The table name
 * @param {object} conditions - The conditions to match
 * @returns {Promise<Array>} Array of items
 */
const findItems = async (tableName, conditions = {}) => {
	const items = await scanItems(tableName);
	
	return items.filter(item => {
		return Object.keys(conditions).every(key => {
			if (Array.isArray(conditions[key])) {
				return conditions[key].includes(item[key]);
			}
			return item[key] === conditions[key];
		});
	});
};

/**
 * Find one item by conditions
 * @param {string} tableName - The table name
 * @param {object} conditions - The conditions to match
 * @returns {Promise<object|null>} The item or null if not found
 */
const findOne = async (tableName, conditions = {}) => {
	const items = await findItems(tableName, conditions);
	return items[0] || null;
};

module.exports = {
	createItem,
	getItemById,
	getItemByEmail,
	getItemBySlug,
	updateItem,
	deleteItem,
	queryByField,
	scanItems,
	findItems,
	findOne,
}; 