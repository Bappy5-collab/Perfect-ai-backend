const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, marshallOptions, unmarshallOptions } = require('@aws-sdk/lib-dynamodb');

// DynamoDB client configuration
const client = new DynamoDBClient({
	region: process.env.AWS_REGION || 'us-east-1',
	credentials: {
		accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'dummy-access-key',
		secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'dummy-secret-key',
	},
});

// Document client for easier operations with marshalling options
const docClient = DynamoDBDocumentClient.from(client, {
	marshallOptions: {
		convertClassInstanceToMap: true,
		removeUndefinedValues: true,
	},
	unmarshallOptions: {
		wrapNumbers: false,
	},
});

// Table names
const TABLES = {
	ADMINS: 'admins',
	USERS: 'users',
	PRODUCTS: 'products',
	CATEGORIES: 'categories',
	ARTICLES: 'articles',
	ACADEMY: 'academy',
	SELLERS: 'sellers',
	MANAGE_FILTERS: 'manage_filters',
	USER_BEHAVIOR: 'user_behavior',
	USER_RECOMMENDATIONS: 'user_recommendations',
};

// Table schemas for reference
const TABLE_SCHEMAS = {
	[TABLES.ADMINS]: {
		TableName: TABLES.ADMINS,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'email', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'email-index',
				KeySchema: [
					{ AttributeName: 'email', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.USERS]: {
		TableName: TABLES.USERS,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'email', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'email-index',
				KeySchema: [
					{ AttributeName: 'email', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.PRODUCTS]: {
		TableName: TABLES.PRODUCTS,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'slug', AttributeType: 'S' },
			{ AttributeName: 'categoryId', AttributeType: 'S' },
			{ AttributeName: 'subCategoryId', AttributeType: 'S' },
			{ AttributeName: 'subsubCategoryId', AttributeType: 'S' },
			{ AttributeName: 'sellerId', AttributeType: 'S' },
			{ AttributeName: 'status', AttributeType: 'S' },
			{ AttributeName: 'platforms', AttributeType: 'S' },
			{ AttributeName: 'targetAudience', AttributeType: 'S' },
			{ AttributeName: 'supportedLanguages', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'slug-index',
				KeySchema: [
					{ AttributeName: 'slug', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'category-index',
				KeySchema: [
					{ AttributeName: 'categoryId', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'subcategory-index',
				KeySchema: [
					{ AttributeName: 'subCategoryId', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'subsubcategory-index',
				KeySchema: [
					{ AttributeName: 'subsubCategoryId', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'seller-index',
				KeySchema: [
					{ AttributeName: 'sellerId', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'status-index',
				KeySchema: [
					{ AttributeName: 'status', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'platform-index',
				KeySchema: [
					{ AttributeName: 'platforms', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'audience-index',
				KeySchema: [
					{ AttributeName: 'targetAudience', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'language-index',
				KeySchema: [
					{ AttributeName: 'supportedLanguages', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.CATEGORIES]: {
		TableName: TABLES.CATEGORIES,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'slug', AttributeType: 'S' },
			{ AttributeName: 'parentId', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'slug-index',
				KeySchema: [
					{ AttributeName: 'slug', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'parent-index',
				KeySchema: [
					{ AttributeName: 'parentId', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.ARTICLES]: {
		TableName: TABLES.ARTICLES,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'slug', AttributeType: 'S' },
			{ AttributeName: 'status', AttributeType: 'S' },
			{ AttributeName: 'category', AttributeType: 'S' },
			{ AttributeName: 'isFeatured', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'slug-index',
				KeySchema: [
					{ AttributeName: 'slug', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'status-publishDate-index',
				KeySchema: [
					{ AttributeName: 'status', KeyType: 'HASH' },
					{ AttributeName: 'publishDate', KeyType: 'RANGE' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'category-status-index',
				KeySchema: [
					{ AttributeName: 'category', KeyType: 'HASH' },
					{ AttributeName: 'status', KeyType: 'RANGE' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'featured-index',
				KeySchema: [
					{ AttributeName: 'isFeatured', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.ACADEMY]: {
		TableName: TABLES.ACADEMY,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'slug', AttributeType: 'S' },
			{ AttributeName: 'status', AttributeType: 'S' },
			{ AttributeName: 'category', AttributeType: 'S' },
			{ AttributeName: 'isFeatured', AttributeType: 'S' },
			{ AttributeName: 'publishDate', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'slug-index',
				KeySchema: [
					{ AttributeName: 'slug', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'status-publishDate-index',
				KeySchema: [
					{ AttributeName: 'status', KeyType: 'HASH' },
					{ AttributeName: 'publishDate', KeyType: 'RANGE' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'category-status-index',
				KeySchema: [
					{ AttributeName: 'category', KeyType: 'HASH' },
					{ AttributeName: 'status', KeyType: 'RANGE' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'featured-index',
				KeySchema: [
					{ AttributeName: 'isFeatured', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.SELLERS]: {
		TableName: TABLES.SELLERS,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'email', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'email-index',
				KeySchema: [
					{ AttributeName: 'email', KeyType: 'HASH' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.MANAGE_FILTERS]: {
		TableName: TABLES.MANAGE_FILTERS,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.USER_BEHAVIOR]: {
		TableName: TABLES.USER_BEHAVIOR,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'userId', AttributeType: 'S' },
			{ AttributeName: 'entityType', AttributeType: 'S' },
			{ AttributeName: 'timestamp', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'user-index',
				KeySchema: [
					{ AttributeName: 'userId', KeyType: 'HASH' },
					{ AttributeName: 'timestamp', KeyType: 'RANGE' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
			{
				IndexName: 'entity-index',
				KeySchema: [
					{ AttributeName: 'entityType', KeyType: 'HASH' },
					{ AttributeName: 'timestamp', KeyType: 'RANGE' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	[TABLES.USER_RECOMMENDATIONS]: {
		TableName: TABLES.USER_RECOMMENDATIONS,
		KeySchema: [
			{ AttributeName: 'id', KeyType: 'HASH' },
		],
		AttributeDefinitions: [
			{ AttributeName: 'id', AttributeType: 'S' },
			{ AttributeName: 'userId', AttributeType: 'S' },
			{ AttributeName: 'recommendationType', AttributeType: 'S' },
			{ AttributeName: 'generatedAt', AttributeType: 'S' },
		],
		GlobalSecondaryIndexes: [
			{
				IndexName: 'user-index',
				KeySchema: [
					{ AttributeName: 'userId', KeyType: 'HASH' },
					{ AttributeName: 'generatedAt', KeyType: 'RANGE' },
				],
				Projection: {
					ProjectionType: 'ALL',
				},
			},
		],
		BillingMode: 'PAY_PER_REQUEST',
	},
	
};

module.exports = {
	client,
	docClient,
	TABLES,
	TABLE_SCHEMAS,
}; 