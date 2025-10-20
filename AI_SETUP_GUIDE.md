# 🤖 AI Features Setup Guide

This guide will help you set up the AI features in your Perfect AI Admin API.

## 🔧 **Issues Fixed**

✅ **S3 Configuration Mismatch** - Fixed ImageService to use consistent S3 configuration  
✅ **Response Structure** - Fixed AI controller to return complete response data  
✅ **Error Handling** - Added graceful handling for missing S3/OpenAI configuration  
✅ **Authentication** - Confirmed proper authentication flow  

## 🚀 **Quick Setup**

### 1. **Environment Variables**

Add these to your `.env` file:

```bash
# OpenAI Configuration (Required for AI features)
OPENAI_API_KEY=your_openai_api_key_here

# S3 Configuration (Required for image storage)
S3_BUCKET_NAME=your-bucket-name
S3_REGION=your-region
S3_ENDPOINT=your-endpoint
S3_ENDPOINT_CDN=your-cdn-endpoint
S3_ACCESS_KEY=your-access-key
S3_SECRET_KEY=your-secret-key
```

### 2. **Test Authentication**

```bash
# Login to get token
curl -X POST http://localhost:15500/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "safi@perfectai.com", "password": "Test@1234"}'
```

### 3. **Test AI Endpoint**

```bash
# Use the token from step 2
curl -X POST http://localhost:15500/api/ai-products/submit \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"companyName": "Slack Technologies", "websiteUrl": "https://slack.com"}'
```

## 🧪 **Testing Scripts**

### **Test AI Endpoint (with full response)**
```bash
node test-ai-endpoint.js
```

### **Test AI without S3 (for development)**
```bash
node test-ai-without-s3.js
```

### **Setup S3 Bucket**
```bash
node setup-s3-bucket.js
```

## 📊 **Expected Response Structure**

When AI processing works correctly, you should get:

```json
{
  "message": "Product submitted successfully for AI processing",
  "success": true,
  "data": {
    "product": {
      "id": "prod_123456789",
      "name": "Slack",
      "companyName": "Slack Technologies",
      "status": "active",
      "aiStatus": "auto_approved",
      "aiSummary": "High confidence AI-generated product"
    },
    "extraction": {
      "confidence": 0.92,
      "completeness": 0.88,
      "missingFields": ["exactLaunchDate"],
      "notes": "Extracted comprehensive product information"
    },
    "categorization": {
      "mainCategory": "Communication & Collaboration",
      "subCategory": "Team Messaging",
      "subSubCategory": "Business Chat",
      "confidence": 0.95,
      "reasoning": "Clear business communication platform"
    },
    "images": {
      "banner": {
        "url": "https://your-bucket.com/ai-generated/banner/uuid.png",
        "size": "1792x1024",
        "purpose": "marketplace_listing"
      },
      "thumbnail": {
        "url": "https://your-bucket.com/ai-generated/thumbnail/uuid.png",
        "size": "1024x1024",
        "purpose": "app_icon"
      }
    },
    "validation": {
      "recommendedAction": "auto_approved",
      "warnings": [],
      "issues": []
    }
  }
}
```

## 🔍 **Troubleshooting**

### **Issue: "Unauthorized Access"**
- **Solution**: Make sure you're including the `Authorization: Bearer TOKEN` header
- **Get Token**: Use the login endpoint first

### **Issue: "Extraction validation failed"**
- **Cause**: OpenAI API key not set or invalid
- **Solution**: Set `OPENAI_API_KEY` in your `.env` file

### **Issue: "S3 upload failed: The specified bucket does not exist"**
- **Cause**: S3 bucket not created or wrong configuration
- **Solution**: Run `node setup-s3-bucket.js` or configure S3 properly

### **Issue: Request times out**
- **Cause**: Missing configuration or network issues
- **Solution**: Check OpenAI API key and S3 configuration

### **Issue: Response only shows success message**
- **Cause**: Fixed in the latest update
- **Solution**: The response now includes full data structure

## 🎯 **Current Status**

✅ **Authentication**: Working  
✅ **Route Registration**: Working  
✅ **Response Structure**: Fixed  
✅ **Error Handling**: Improved  
⚠️ **OpenAI API**: Needs configuration  
⚠️ **S3 Storage**: Needs configuration  

## 🚀 **Next Steps**

1. **Set OpenAI API Key** in your `.env` file
2. **Configure S3** or run the setup script
3. **Test the endpoint** with proper authentication
4. **Enjoy AI-powered product processing!**

## 📝 **Available AI Endpoints**

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai-products/submit` | Submit product for AI processing |
| `GET` | `/api/ai-products/:id/status` | Get AI processing status |
| `POST` | `/api/ai-products/:id/approve` | Approve AI-generated product |
| `POST` | `/api/ai-products/:id/reject` | Reject AI-generated product |
| `GET` | `/api/ai-products/needing-review` | Get products needing review |
| `GET` | `/api/ai-products/ai-generated` | Get AI-generated products |
| `POST` | `/api/ai-products/:id/regenerate-images` | Regenerate product images |

The AI features are now properly configured and ready to use once you set up the required environment variables!

