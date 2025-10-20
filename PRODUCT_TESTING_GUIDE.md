# Product API Testing Guide

This guide provides comprehensive testing instructions for all product endpoints in the Perfect AI Admin API.

## Base URLs

- **Admin/Management API**: `http://localhost:3000/api/management/products`
- **Public API**: `http://localhost:3000/public/products`

## Authentication

For admin/management endpoints, you need to include a valid JWT token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Product Schema

The product schema now includes the following fields:

```json
{
  "name": "String",
  "description": "String", 
  "longDescription": "String",
  "affiliateLink": "String",
  "docLink": "String",
  "image": "String",
  "video": "String",
  "categoryId": "String",
  "subCategoryId": "String",
  "subsubCategoryId": "String",
  "sellerId": "String",
  "seoConfig": {
    "title": "String",
    "description": "String",
    "keywords": "String"
  },
  "supportedLanguages": ["String"],
  "platforms": ["String"],
  "targetAudience": ["String"],
  "pricePlans": [
    {
      "name": "String",
      "description": "String", 
      "price": "Number",
      "features": ["String"],
      "isPopular": "Boolean"
    }
  ]
}
```

## Sample Product Data

### Sample Product 1 - AI Writing Tool
```json
{
  "name": "PerfectAI Writer Pro",
  "description": "Advanced AI-powered writing assistant for content creators",
  "longDescription": "PerfectAI Writer Pro is a comprehensive AI writing tool that helps content creators, marketers, and businesses generate high-quality content. Features include article writing, blog post generation, social media content, and more.",
  "affiliateLink": "https://perfectai.com/affiliate/writer-pro",
  "docLink": "https://docs.perfectai.com/writer-pro",
  "image": "https://example.com/images/writer-pro.jpg",
  "video": "https://example.com/videos/writer-pro-demo.mp4",
  "categoryId": "ai-tools",
  "subCategoryId": "writing-tools",
  "subsubCategoryId": "content-generation",
  "sellerId": "seller-001",
  "seoConfig": {
    "title": "PerfectAI Writer Pro - AI Writing Assistant",
    "description": "Generate high-quality content with AI-powered writing assistance",
    "keywords": "AI writing, content generation, blog writing, copywriting"
  },
  "supportedLanguages": ["English", "Spanish", "French", "German"],
  "platforms": ["Web", "iOS", "Android"],
  "targetAudience": ["Content Creators", "Marketers", "Businesses", "Students"],
  "pricePlans": [
    {
      "name": "Starter",
      "description": "Perfect for individuals getting started",
      "price": 29.99,
      "features": ["1000 words/month", "Basic templates", "Email support"],
      "isPopular": false
    },
    {
      "name": "Professional",
      "description": "Most popular choice for professionals",
      "price": 79.99,
      "features": ["10000 words/month", "Advanced templates", "Priority support", "API access"],
      "isPopular": true
    },
    {
      "name": "Enterprise",
      "description": "For large teams and organizations",
      "price": 199.99,
      "features": ["Unlimited words", "Custom templates", "Dedicated support", "White-label options"],
      "isPopular": false
    }
  ]
}
```

### Sample Product 2 - AI Image Generator
```json
{
  "name": "PerfectAI Image Creator",
  "description": "Generate stunning AI images from text descriptions",
  "longDescription": "PerfectAI Image Creator transforms your text descriptions into beautiful, high-resolution images. Perfect for designers, marketers, and creative professionals who need unique visuals.",
  "affiliateLink": "https://perfectai.com/affiliate/image-creator",
  "docLink": "https://docs.perfectai.com/image-creator",
  "image": "https://example.com/images/image-creator.jpg",
  "video": "https://example.com/videos/image-creator-demo.mp4",
  "categoryId": "ai-tools",
  "subCategoryId": "image-tools",
  "subsubCategoryId": "image-generation",
  "sellerId": "seller-002",
  "seoConfig": {
    "title": "PerfectAI Image Creator - AI Image Generation",
    "description": "Create stunning AI images from text with our advanced image generation tool",
    "keywords": "AI images, image generation, text to image, AI art"
  },
  "supportedLanguages": ["English", "Spanish", "French", "German", "Chinese"],
  "platforms": ["Web", "Desktop App"],
  "targetAudience": ["Designers", "Marketers", "Content Creators", "Artists"],
  "pricePlans": [
    {
      "name": "Basic",
      "description": "For occasional image generation",
      "price": 19.99,
      "features": ["100 images/month", "Standard resolution", "Basic styles"],
      "isPopular": false
    },
    {
      "name": "Pro",
      "description": "For professional use",
      "price": 49.99,
      "features": ["500 images/month", "High resolution", "Advanced styles", "Commercial license"],
      "isPopular": true
    }
  ]
}
```

## Testing Endpoints

### 1. Create Product (Admin Only)

**Endpoint**: `POST /api/management/products/create`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Body**: Use one of the sample products above

**Expected Response**: 201 Created with success message

### 2. List All Products (Admin)

**Endpoint**: `GET /api/management/products/list`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
```

**Query Parameters**:
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `categoryId`: Filter by category
- `subCategoryId`: Filter by subcategory
- `subsubCategoryId`: Filter by sub-subcategory
- `platform`: Filter by platform
- `audience`: Filter by target audience
- `language`: Filter by supported language
- `status`: Filter by status

**Example**: `GET /api/management/products/list?page=1&limit=5&categoryId=ai-tools`

### 3. Get Product Details (Admin)

**Endpoint**: `GET /api/management/products/details/:productID`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
```

**Expected Response**: Product object with all details

### 4. Update Product (Admin Only)

**Endpoint**: `PUT /api/management/products/update/:productID`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
Content-Type: application/json
```

**Body**: Partial update data
```json
{
  "description": "Updated description",
  "pricePlans": [
    {
      "name": "Premium",
      "description": "New premium plan",
      "price": 99.99,
      "features": ["Unlimited everything", "Priority support"],
      "isPopular": true
    }
  ]
}
```

### 5. Delete Product (Admin Only)

**Endpoint**: `DELETE /api/management/products/delete/:productID`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
```

### 6. Filter Products by Category (Admin)

**Endpoint**: `GET /api/management/products/category/:categoryId`

**Example**: `GET /api/management/products/category/ai-tools`

### 7. Filter Products by Subcategory (Admin)

**Endpoint**: `GET /api/management/products/subcategory/:subCategoryId`

**Example**: `GET /api/management/products/subcategory/writing-tools`

### 8. Filter Products by Seller (Admin)

**Endpoint**: `GET /api/management/products/seller/:sellerId`

**Example**: `GET /api/management/products/seller/seller-001`

### 9. Filter Products by Platform (Admin)

**Endpoint**: `GET /api/management/products/platform/:platform`

**Example**: `GET /api/management/products/platform/Web`

### 10. Filter Products by Target Audience (Admin)

**Endpoint**: `GET /api/management/products/audience/:audience`

**Example**: `GET /api/management/products/audience/Marketers`

### 11. Filter Products by Language (Admin)

**Endpoint**: `GET /api/management/products/language/:language`

**Example**: `GET /api/management/products/language/English`

### 12. Filter Products by Status (Admin)

**Endpoint**: `GET /api/management/products/status/:status`

**Example**: `GET /api/management/products/status/approved`

## Public Endpoints (No Authentication Required)

### 13. List All Approved Products (Public)

**Endpoint**: `GET /public/products/list`

**Query Parameters**: Same as admin list endpoint

**Note**: Only shows products with status "approved"

### 14. Get Product Details (Public)

**Endpoint**: `GET /public/products/details/:productID`

**Note**: Only shows approved products

### 15. Filter Products by Category (Public)

**Endpoint**: `GET /public/products/category/:categoryId`

**Note**: Only shows approved products

### 16. Filter Products by Subcategory (Public)

**Endpoint**: `GET /public/products/subcategory/:subCategoryId`

**Note**: Only shows approved products

### 17. Filter Products by Seller (Public)

**Endpoint**: `GET /public/products/seller/:sellerId`

**Note**: Only shows approved products

### 18. Filter Products by Platform (Public)

**Endpoint**: `GET /public/products/platform/:platform`

**Note**: Only shows approved products

### 19. Filter Products by Target Audience (Public)

**Endpoint**: `GET /public/products/audience/:audience`

**Note**: Only shows approved products

### 20. Filter Products by Language (Public)

**Endpoint**: `GET /public/products/language/:language`

**Note**: Only shows approved products

## File Upload Endpoints (Admin Only)

### 21. Upload Main Image

**Endpoint**: `POST /api/management/products/upload-main-image`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
Content-Type: multipart/form-data
```

**Body**: Form data with `image` field

### 22. Upload Screenshots

**Endpoint**: `POST /api/management/products/upload-screenshots`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
Content-Type: multipart/form-data
```

**Body**: Form data with `images` field (array of files)

### 23. Upload Video

**Endpoint**: `POST /api/management/products/upload-video`

**Headers**:
```
Authorization: Bearer <admin-jwt-token>
Content-Type: multipart/form-data
```

**Body**: Form data with `video` field

## Testing Scenarios

### Scenario 1: Complete Product Lifecycle
1. Create a product with sample data
2. Verify product appears in list
3. Update product details
4. Verify changes are reflected
5. Delete the product
6. Verify product is removed

### Scenario 2: Filtering and Search
1. Create multiple products with different categories/platforms
2. Test all filter endpoints
3. Verify correct products are returned
4. Test pagination with filters

### Scenario 3: Public vs Admin Access
1. Create products with different statuses
2. Test public endpoints (should only show approved)
3. Test admin endpoints (should show all)
4. Verify security is maintained

### Scenario 4: File Uploads
1. Test image upload
2. Test multiple screenshot uploads
3. Test video upload
4. Verify file URLs are returned correctly

### Scenario 5: Validation
1. Test creating product without required fields
2. Test invalid data types
3. Verify proper error messages
4. Test edge cases

## Error Handling

The API should return appropriate HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request (validation errors)
- `401`: Unauthorized (missing/invalid token)
- `404`: Not Found
- `500`: Internal Server Error

## Performance Testing

Test with:
- Large numbers of products (1000+)
- Complex filters
- Pagination with large datasets
- Concurrent requests

## Security Testing

Verify:
- Admin endpoints require authentication
- Public endpoints don't expose sensitive data
- Input validation prevents injection attacks
- File uploads are properly secured

## Notes

- All timestamps are automatically generated
- Product IDs are auto-generated UUIDs
- Slugs are auto-generated from product names
- Status defaults to "pending" for new products
- Only admins can approve products (set status to "approved")
