# DynamoDB Migration Guide

This project has been migrated from MongoDB/Mongoose to DynamoDB. All endpoints and business logic remain the same, but the underlying database has been changed.

## Changes Made

### 1. Database Configuration
- Removed MongoDB connection and Mongoose dependencies
- Added AWS SDK for DynamoDB
- Created DynamoDB configuration in `config/dynamodb.js`
- Updated environment variables to use AWS credentials

### 2. Models
All models have been converted from Mongoose schemas to DynamoDB classes:

- `models/admins.js` - Admin user management
- `models/users.js` - User management  
- `models/sellers.js` - Seller management
- `models/categories.js` - Category management
- `models/products.js` - Product management
- `models/articles.js` - Article management

### 3. Services
All services have been updated to work with the new DynamoDB models:

- `services/adminService.js`
- `services/authService.js`
- `services/productService.js`
- `services/categoryService.js`
- `services/articleService.js`
- `services/sellerService.js`

### 4. Utilities
- Updated `utils/dynamodb.js` with common DynamoDB operations
- Updated `utils/common.js` to work with DynamoDB models
- Updated `utils/server.js` to initialize DynamoDB instead of MongoDB

## Environment Variables

Update your `.env` file to include AWS credentials:

```env
# Remove MongoDB variables
# MONGO_CONN_URL=
# MONGO_DB_NAME=

# Add AWS credentials
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
```

## Setup

1. Install dependencies:
```bash
npm install
```

2. Set up DynamoDB tables:
```bash
npm run setup-dynamodb
```

3. Start the server:
```bash
npm run dev
```

## API Endpoints

All API endpoints remain the same. The migration is transparent to API consumers.

### Authentication
- `POST /auth/login` - Admin login
- `POST /auth/register` - Admin registration

### Categories
- `GET /categories` - List categories
- `POST /categories` - Create category
- `PUT /categories/:id` - Update category
- `DELETE /categories/:id` - Delete category

### Products
- `GET /products` - List products
- `POST /products` - Create product
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product

### Articles
- `GET /articles` - List articles
- `POST /articles` - Create article
- `PUT /articles/:id` - Update article
- `DELETE /articles/:id` - Delete article

## DynamoDB Tables

The following tables will be created automatically:

- `admins` - Admin users
- `users` - Regular users
- `sellers` - Seller accounts
- `categories` - Product categories
- `products` - Products
- `articles` - Blog articles

Each table includes appropriate Global Secondary Indexes (GSI) for efficient querying.

## Migration Notes

1. **IDs**: Changed from MongoDB ObjectIds to UUID strings
2. **Timestamps**: Using ISO string format instead of Date objects
3. **Relationships**: Using string IDs instead of ObjectId references
4. **Queries**: Replaced Mongoose queries with DynamoDB operations
5. **Pagination**: Implemented client-side pagination for DynamoDB

## Troubleshooting

### Common Issues

1. **AWS Credentials**: Ensure your AWS credentials are properly configured
2. **Table Creation**: Tables are created automatically on first run
3. **Permissions**: Ensure your AWS user has DynamoDB permissions

### Error Handling

The application includes proper error handling for DynamoDB-specific errors:
- `ValidationException` - Invalid data
- `ConditionalCheckFailedException` - Condition check failed
- `ResourceNotFoundException` - Table not found
- `ProvisionedThroughputExceededException` - Rate limit exceeded

## Performance Considerations

1. **Scan Operations**: Some operations use table scans which can be expensive for large datasets
2. **Indexes**: GSIs are used for efficient querying
3. **Pagination**: Implemented to handle large result sets
4. **Caching**: Consider implementing caching for frequently accessed data

## Future Improvements

1. **Batch Operations**: Implement batch read/write operations
2. **Caching**: Add Redis or similar for caching
3. **Optimization**: Optimize queries based on usage patterns
4. **Monitoring**: Add CloudWatch monitoring for DynamoDB metrics 