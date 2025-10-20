# AI Product Submission Integration

This document describes the AI-powered product submission system that has been integrated into the Perfect AI admin API.

## 🚀 Features

- **AI Product Extraction**: Automatically extracts product information using OpenAI
- **Smart Categorization**: Categorizes products using a configurable taxonomy
- **Image Generation**: Generates marketing images using DALL-E
- **Quality Validation**: Validates AI-generated data with confidence scoring
- **Admin Management**: Full admin interface for managing AI-generated products

## 📋 Prerequisites

1. **OpenAI API Key**: Required for AI processing
2. **AWS Credentials**: Required for S3 image storage and DynamoDB
3. **Node.js 20+**: Required for running the application

## 🛠️ Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Configuration

Create or update your `.env` file with the following variables:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_key_here
S3_BUCKET_NAME=your_s3_bucket_name_here

# Server Configuration
PORT=15500
NODE_ENV=development
```

### 3. Run Setup Script

```bash
node setup-ai-env.js
```

## 🧪 Testing

### Run AI Integration Tests

```bash
npm run test-ai
```

### Manual Testing

1. Start the server:
   ```bash
   npm run dev
   ```

2. Get an admin token by logging in:
   ```bash
   curl -X POST http://localhost:15500/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "admin@example.com", "password": "password"}'
   ```

3. Submit a product for AI processing:
   ```bash
   curl -X POST http://localhost:15500/api/ai-products/submit \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"companyName": "OpenAI", "websiteUrl": "https://openai.com"}'
   ```

## 📚 API Endpoints

### AI Product Submission

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai-products/submit` | Submit product for AI processing |
| GET | `/api/ai-products/:id/status` | Get AI processing status |
| POST | `/api/ai-products/:id/approve` | Approve AI-generated product |
| POST | `/api/ai-products/:id/reject` | Reject AI-generated product |
| GET | `/api/ai-products/needing-review` | Get products needing review |
| GET | `/api/ai-products/ai-generated` | Get AI-generated products |
| POST | `/api/ai-products/:id/regenerate-images` | Regenerate product images |

### Taxonomy Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/taxonomy` | Get current taxonomy |
| PUT | `/api/taxonomy` | Update taxonomy |
| POST | `/api/taxonomy/validate` | Validate a category |
| GET | `/api/taxonomy/:mainCategory` | Get categories by main category |
| GET | `/api/taxonomy/search` | Search categories |
| GET | `/api/taxonomy/stats` | Get taxonomy statistics |

## 🔧 Configuration

### Taxonomy

The taxonomy is stored in `services/ai/taxonomy.js` and can be updated via the API or by modifying the `DEFAULT_TAXONOMY_CSV` constant.

### AI Models

- **Extraction**: GPT-4o-mini (configurable in `services/ai/extractService.js`)
- **Categorization**: GPT-4o-mini (configurable in `services/ai/categorizeService.js`)
- **Images**: DALL-E 3 (configurable in `services/ai/imageService.js`)

### Quality Thresholds

- **Auto-approve**: Confidence ≥ 0.8 AND Completeness ≥ 0.8
- **Needs Review**: Confidence ≥ 0.6 OR Completeness ≥ 0.6
- **Manual Entry**: Confidence < 0.6 AND Completeness < 0.6

## 📊 Data Structure

### AI-Generated Product Fields

```javascript
{
  // Standard product fields
  name: "Product Name",
  description: "Product description",
  // ... other standard fields

  // AI-specific fields
  aiGenerated: true,
  aiConfidence: 0.85,
  aiCompleteness: 0.90,
  aiStatus: "auto_approved", // pending, auto_approved, needs_review, requires_manual_entry, rejected
  aiExtractionData: {
    productInfo: { /* extracted product info */ },
    pricing: { /* extracted pricing info */ },
    integration: { /* extracted integration info */ },
    // ... other extracted data
  },
  aiCategorization: {
    mainCategory: "Analytics",
    subCategory: "Data Visualization",
    subSubCategory: "Dashboards",
    confidence: 0.92
  },
  aiGeneratedImages: {
    mainBanner: {
      url: "https://s3.../banner.png",
      size: "1792x1024"
    },
    thumbnail: {
      url: "https://s3.../thumbnail.png",
      size: "1024x1024"
    }
  }
}
```

## 🚨 Error Handling

The system includes comprehensive error handling:

- **Validation Errors**: Input validation with detailed error messages
- **AI Processing Errors**: Graceful handling of OpenAI API failures
- **S3 Upload Errors**: Fallback handling for image upload failures
- **Database Errors**: Proper error handling for DynamoDB operations

## 📈 Monitoring

### Logs

The system logs all AI processing activities:

- Extraction requests and responses
- Categorization results
- Image generation status
- Error conditions

### Metrics

Track the following metrics:

- AI processing success rate
- Average confidence scores
- Processing time per product
- Image generation success rate
- Review queue length

## 🔒 Security

- All OpenAI API calls are server-side only
- API keys are stored in environment variables
- Admin authentication required for all endpoints
- Input validation and sanitization

## 🚀 Deployment

### Production Considerations

1. **Rate Limiting**: Implement rate limiting for AI endpoints
2. **Caching**: Add Redis caching for frequently accessed data
3. **Monitoring**: Set up monitoring for AI service health
4. **Cost Management**: Monitor OpenAI API usage and costs
5. **Error Alerting**: Set up alerts for AI processing failures

### Environment Variables

Ensure all required environment variables are set in production:

```env
OPENAI_API_KEY=prod_openai_key
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=prod_access_key
AWS_SECRET_ACCESS_KEY=prod_secret_key
S3_BUCKET_NAME=prod_bucket_name
NODE_ENV=production
```

## 🤝 Support

For issues or questions:

1. Check the logs for error details
2. Verify environment variables are set correctly
3. Test with the provided test script
4. Check OpenAI API status and quotas

## 📝 Changelog

### Version 1.0.0
- Initial AI product submission integration
- OpenAI GPT-4o-mini for extraction and categorization
- DALL-E 3 for image generation
- Comprehensive admin management interface
- Quality validation and confidence scoring
