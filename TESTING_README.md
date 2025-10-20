# API Testing Quick Start

This guide will help you quickly test all APIs in your Perfect AI Admin API project.

## 🚀 Quick Start

### 1. Setup Testing Environment
```bash
npm run setup-testing
```

This will:
- Check your environment variables
- Set up the database
- Create a test admin user
- Verify all dependencies

### 2. Start the Server
```bash
npm run dev
```

### 3. Run Health Check
```bash
npm run health-check
```

### 4. Run All Tests
```bash
npm run test-all
```

## 🧪 Available Test Commands

| Command | Description |
|---------|-------------|
| `npm run health-check` | Quick health check of all services |
| `npm run test-all` | Comprehensive test of all APIs |
| `npm run test-admin` | Test admin management APIs |
| `npm run test-products` | Test product management APIs |
| `npm run test-ai` | Test AI integration APIs |
| `npm run test-filters` | Test manage filter APIs |
| `npm run test-categories` | Test category management APIs |

## 📋 What Gets Tested

### ✅ Core Functionality
- Server health and connectivity
- Database connectivity
- Authentication system
- JWT token validation

### ✅ Admin Management
- Create, read, update, delete admins
- Admin profile management
- Admin status toggling
- Pagination and filtering

### ✅ Product Management
- Product CRUD operations
- Product filtering by category, seller, platform, etc.
- File uploads (images, videos)
- Public product endpoints

### ✅ Category Management
- Category CRUD operations
- Category hierarchy management
- Public category endpoints

### ✅ Article Management
- Article CRUD operations
- Article publishing workflow
- Public article endpoints

### ✅ Academy Management
- Academy item CRUD operations
- Course management
- Public academy endpoints

### ✅ Filter Management
- Filter configuration management
- Public filter access
- Filter item operations

### ✅ AI Integration (if configured)
- AI product submission
- Taxonomy management
- AI-generated content processing

## 🔧 Configuration

### Environment Variables
Make sure these are set in your `.env` file:

```env
# Required
ADMIN_SERVER_PORT=3000
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
ACCESS_TOKEN_SECRET=your_secret
REFRESH_TOKEN_SECRET=your_secret
S3_BUCKET_NAME=your_bucket

# Optional (for AI features)
OPENAI_API_KEY=your_openai_key
```

### Test Admin Credentials
Default test admin:
- Email: `admin@example.com`
- Password: `password123`

You can change these in your `.env` file:
```env
ADMIN_EMAIL=your_email@example.com
ADMIN_PASSWORD=your_password
```

## 📊 Understanding Test Results

### Health Check Results
- ✅ **PASS**: Service is working correctly
- ❌ **FAIL**: Service has issues that need attention
- ⚠️ **SKIP**: Service was skipped (usually due to missing configuration)

### Test Results
- ✅ **PASS**: Test completed successfully
- ❌ **FAIL**: Test failed with errors
- ⚠️ **SKIP**: Test was skipped (usually due to missing dependencies)

## 🚨 Troubleshooting

### Common Issues

1. **Server won't start**
   ```bash
   # Check if port is in use
   lsof -i :3000
   
   # Check environment variables
   node -e "console.log(process.env.ADMIN_SERVER_PORT)"
   ```

2. **Database connection fails**
   ```bash
   # Run database setup
   npm run setup-dynamodb
   npm run setup-manage-filters
   ```

3. **Authentication fails**
   ```bash
   # Create test admin
   node create-test-admin.js
   
   # Check admin credentials
   node -e "console.log(process.env.ADMIN_EMAIL)"
   ```

4. **AI features not working**
   ```bash
   # Check OpenAI API key
   node -e "console.log(process.env.OPENAI_API_KEY)"
   
   # Run AI setup
   node setup-ai-env.js
   ```

### Debug Commands

```bash
# Check server health
curl http://localhost:3000/

# Test authentication
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@example.com", "password": "password123"}'

# Test public endpoints
curl http://localhost:3000/public/products/list
curl http://localhost:3000/public/filters
```

## 📚 Additional Resources

- [Comprehensive Testing Guide](COMPREHENSIVE_TESTING_GUIDE.md) - Detailed testing instructions
- [Product API Guide](PRODUCT_TESTING_GUIDE.md) - Product-specific testing
- [Admin CRUD Guide](ADMIN_CRUD_API.md) - Admin management testing
- [Filter Management Guide](MANAGE_FILTER_API.md) - Filter testing
- [AI Integration Guide](AI_INTEGRATION_README.md) - AI features testing

## 🎯 Best Practices

1. **Always run health check first** before running comprehensive tests
2. **Check logs** if tests fail to understand the issue
3. **Test incrementally** - run individual test suites to isolate issues
4. **Keep test data clean** - tests automatically clean up after themselves
5. **Monitor performance** - watch for slow responses during testing
6. **Test both admin and public endpoints** to ensure security

## 🆘 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review the detailed documentation files
3. Check server logs for error messages
4. Verify all environment variables are set correctly
5. Ensure all dependencies are installed

Happy testing! 🚀

