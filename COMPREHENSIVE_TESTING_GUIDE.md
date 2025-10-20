# Comprehensive API Testing Guide

This guide provides step-by-step instructions for testing all APIs in the Perfect AI Admin API project.

## 🚀 Quick Start

### 1. Prerequisites
- Node.js 20+ installed
- AWS credentials configured
- OpenAI API key (for AI features)
- All environment variables set

### 2. Start the Server
```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The server will run on port 3000 (or the port specified in your environment variables).

## 📋 Available APIs

### 1. **Authentication APIs** (`/auth`)
- `POST /auth/login` - Admin login
- `POST /auth/register` - Admin registration
- `POST /auth/refresh` - Refresh JWT token

### 2. **Admin Management APIs** (`/api/management/admins`)
- `POST /api/management/admins/create` - Create admin
- `GET /api/management/admins/list` - List all admins
- `GET /api/management/admins/:id` - Get admin by ID
- `PUT /api/management/admins/:id` - Update admin
- `DELETE /api/management/admins/:id` - Delete admin
- `PATCH /api/management/admins/:id/toggle-status` - Toggle admin status
- `GET /api/management/admins/profile/me` - Get current admin profile
- `PUT /api/management/admins/profile/me` - Update current admin profile

### 3. **Product Management APIs** (`/api/management/products`)
- `POST /api/management/products/create` - Create product
- `GET /api/management/products/list` - List all products
- `GET /api/management/products/details/:id` - Get product details
- `PUT /api/management/products/update/:id` - Update product
- `DELETE /api/management/products/delete/:id` - Delete product
- `GET /api/management/products/category/:categoryId` - Filter by category
- `GET /api/management/products/subcategory/:subCategoryId` - Filter by subcategory
- `GET /api/management/products/seller/:sellerId` - Filter by seller
- `GET /api/management/products/platform/:platform` - Filter by platform
- `GET /api/management/products/audience/:audience` - Filter by audience
- `GET /api/management/products/language/:language` - Filter by language
- `GET /api/management/products/status/:status` - Filter by status
- `POST /api/management/products/upload-main-image` - Upload main image
- `POST /api/management/products/upload-screenshots` - Upload screenshots
- `POST /api/management/products/upload-video` - Upload video

### 4. **Public Product APIs** (`/public/products`)
- `GET /public/products/list` - List approved products
- `GET /public/products/details/:id` - Get product details
- `GET /public/products/category/:categoryId` - Filter by category
- `GET /public/products/subcategory/:subCategoryId` - Filter by subcategory
- `GET /public/products/seller/:sellerId` - Filter by seller
- `GET /public/products/platform/:platform` - Filter by platform
- `GET /public/products/audience/:audience` - Filter by audience
- `GET /public/products/language/:language` - Filter by language

### 5. **Category Management APIs** (`/api/management/categories`)
- `POST /api/management/categories/create` - Create category
- `GET /api/management/categories/list` - List all categories
- `GET /api/management/categories/details/:id` - Get category details
- `PUT /api/management/categories/update/:id` - Update category
- `DELETE /api/management/categories/delete/:id` - Delete category

### 6. **Article Management APIs** (`/api/management/articles`)
- `POST /api/management/articles/create` - Create article
- `GET /api/management/articles/list` - List all articles
- `GET /api/management/articles/details/:id` - Get article details
- `PUT /api/management/articles/update/:id` - Update article
- `DELETE /api/management/articles/delete/:id` - Delete article

### 7. **Academy Management APIs** (`/api/management/academy`)
- `POST /api/management/academy/create` - Create academy item
- `GET /api/management/academy/list` - List all academy items
- `GET /api/management/academy/details/:id` - Get academy item details
- `PUT /api/management/academy/update/:id` - Update academy item
- `DELETE /api/management/academy/delete/:id` - Delete academy item

### 8. **Manage Filter APIs** (`/api/manage-filter/filters`)
- `GET /api/manage-filter/filters` - Get complete filter configuration
- `PUT /api/manage-filter/filters` - Update complete filter configuration
- `GET /api/manage-filter/filters/:sectionName` - Get specific filter section
- `PUT /api/manage-filter/filters/:sectionName` - Update specific filter section
- `POST /api/manage-filter/filters/:sectionName/items` - Add new filter item
- `DELETE /api/manage-filter/filters/:sectionName/items/:itemIndex` - Remove filter item
- `PATCH /api/manage-filter/filters/:sectionName/items/:itemIndex/toggle` - Toggle filter item
- `POST /api/manage-filter/filters/reset` - Reset to default configuration
- `POST /api/manage-filter/filters/initialize` - Initialize filter configuration

### 9. **Public Filter APIs** (`/public/filters`)
- `GET /public/filters` - Get complete filter configuration
- `GET /public/filters/:sectionName` - Get specific filter section

### 10. **AI Product APIs** (`/api/ai-products`)
- `POST /api/ai-products/submit` - Submit product for AI processing
- `GET /api/ai-products/:id/status` - Get AI processing status
- `POST /api/ai-products/:id/approve` - Approve AI-generated product
- `POST /api/ai-products/:id/reject` - Reject AI-generated product
- `GET /api/ai-products/needing-review` - Get products needing review
- `GET /api/ai-products/ai-generated` - Get AI-generated products
- `POST /api/ai-products/:id/regenerate-images` - Regenerate product images

### 11. **Taxonomy APIs** (`/api/taxonomy`)
- `GET /api/taxonomy` - Get current taxonomy
- `PUT /api/taxonomy` - Update taxonomy
- `POST /api/taxonomy/validate` - Validate a category
- `GET /api/taxonomy/:mainCategory` - Get categories by main category
- `GET /api/taxonomy/search` - Search categories
- `GET /api/taxonomy/stats` - Get taxonomy statistics

## 🧪 Testing Methods

### Method 1: Using Test Scripts (Recommended)

#### 1. Test Admin CRUD Operations
```bash
node test-admin-crud.js
```

#### 2. Test Product APIs
```bash
# First, get an admin token by logging in
# Then update the ADMIN_TOKEN in test-products.js
node test-products.js
```

#### 3. Test AI Integration
```bash
# Make sure OpenAI API key is set
node test-ai-integration.js
```

#### 4. Test Manage Filters
```bash
node test-manage-filters.js
```

#### 5. Test Categories
```bash
node test-category.js
```

### Method 2: Using Postman Collection

Import the `Product_API_Postman_Collection.json` file into Postman to test all endpoints with a GUI interface.

### Method 3: Using cURL Commands

#### 1. Get Admin Token
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password"}'
```

#### 2. Test Product Creation
```bash
curl -X POST http://localhost:3000/api/management/products/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Product",
    "description": "Test Description",
    "categoryId": "test-category",
    "sellerId": "test-seller"
  }'
```

#### 3. Test Public Endpoints
```bash
curl http://localhost:3000/public/products/list
```

## 🔧 Setup and Configuration

### 1. Environment Variables
Make sure these environment variables are set in your `.env` file:

```env
# Server Configuration
ADMIN_SERVER_PORT=3000
NODE_ENV=development

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key

# JWT Configuration
ACCESS_TOKEN_SECRET=your_access_token_secret
ACCESS_TOKEN_ALGO=HS256
ACCESS_TOKEN_LIFE=1h
REFRESH_TOKEN_SECRET=your_refresh_token_secret
REFRESH_TOKEN_LIFE=7d
REFRESH_TOKEN_ALGO=HS256

# S3 Configuration
S3_REGION=us-east-1
S3_ENDPOINT=https://s3.amazonaws.com
S3_ENDPOINT_CDN=https://your-cdn-domain.com
S3_ACCESS_KEY=your_s3_access_key
S3_SECRET_KEY=your_s3_secret_key
S3_BUCKET_NAME=your_bucket_name

# OpenAI Configuration (for AI features)
OPENAI_API_KEY=your_openai_api_key
```

### 2. Database Setup
```bash
# Setup DynamoDB tables
npm run setup-dynamodb

# Setup manage filters
npm run setup-manage-filters
```

### 3. Create Test Admin
```bash
# Create a test admin user
node create-test-admin.js
```

## 📊 Testing Scenarios

### 1. Complete API Workflow Test
1. Start the server
2. Create an admin user
3. Login to get JWT token
4. Test all CRUD operations for each module
5. Test public endpoints
6. Test AI integration (if configured)
7. Test file uploads
8. Test filtering and pagination

### 2. Security Testing
1. Test authentication requirements
2. Test JWT token validation
3. Test public vs private endpoint access
4. Test input validation
5. Test file upload security

### 3. Performance Testing
1. Test with large datasets
2. Test pagination performance
3. Test concurrent requests
4. Test AI processing performance

### 4. Error Handling Testing
1. Test invalid input data
2. Test missing required fields
3. Test invalid JWT tokens
4. Test non-existent resources
5. Test server errors

## 🚨 Troubleshooting

### Common Issues

1. **Server won't start**
   - Check if port is already in use
   - Verify all environment variables are set
   - Check AWS credentials

2. **Authentication fails**
   - Verify JWT secrets are set
   - Check token expiration
   - Ensure admin user exists

3. **Database errors**
   - Run setup scripts
   - Check AWS credentials
   - Verify DynamoDB tables exist

4. **AI features not working**
   - Check OpenAI API key
   - Verify API quotas
   - Check network connectivity

### Debug Commands

```bash
# Check server health
curl http://localhost:3000/

# Check environment variables
node -e "console.log(process.env)"

# Test database connection
node -e "require('./services').adminsService.findAllWithPagination({page:1,limit:1}).then(console.log)"

# Check AI configuration
node setup-ai-env.js
```

## 📈 Monitoring

### Health Checks
- Server health: `GET /`
- Database health: Check any CRUD operation
- AI health: Test AI product submission

### Logs
- Server logs are displayed in console
- Error logs include stack traces
- AI processing logs include confidence scores

### Metrics to Track
- API response times
- Success/failure rates
- AI processing success rate
- Database query performance
- File upload success rate

## 🎯 Best Practices

1. **Always test with valid data first**
2. **Test error scenarios**
3. **Use proper authentication**
4. **Test both admin and public endpoints**
5. **Verify data persistence**
6. **Test file uploads with real files**
7. **Monitor performance with large datasets**
8. **Test AI features with real company data**

## 📝 Test Results

After running tests, you should see:
- ✅ All CRUD operations working
- ✅ Authentication working
- ✅ Public endpoints accessible
- ✅ File uploads working
- ✅ AI integration working (if configured)
- ✅ Filtering and pagination working
- ✅ Error handling working

If any tests fail, check the error messages and refer to the troubleshooting section.

