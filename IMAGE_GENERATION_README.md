# Image Generation for AI Products

This document describes the enhanced image generation functionality for the AI products endpoint at `http://localhost:15500/api/ai-products/submit`.

## Overview

The image generation system now supports two approaches:
1. **Web Scraping**: Extract existing images from product websites
2. **AI Generation**: Generate images using OpenAI's DALL-E 3 when scraping fails

## Architecture

### Services

- **WebScraperService**: Handles web scraping using Axios + Cheerio and Puppeteer
- **ImageService**: Orchestrates the complete image generation process
- **OpenAI Integration**: Uses DALL-E 3 for AI-generated images

### Flow

```
1. Extract product data from website
2. Categorize product
3. Attempt web scraping for images
4. If no good images found, generate with AI
5. Upload to S3 and return URLs
```

## Image Output Format

The system returns images in the following format:

```json
{
  "mainBanner": {
    "url": "string",
    "size": "1792x1024",
    "purpose": "marketplace_listing",
    "source": "web_scraping|ai_generated",
    "scrapedAt": "ISO-8601",
    "generatedAt": "ISO-8601"
  },
  "thumbnail": {
    "url": "string", 
    "size": "1024x1024",
    "purpose": "app_icon",
    "source": "web_scraping|ai_generated",
    "scrapedAt": "ISO-8601",
    "generatedAt": "ISO-8601"
  },
  "generatedAt": "ISO-8601",
  "source": "web_scraping|ai_generated|mixed",
  "allImages": [
    {
      "url": "string",
      "alt": "string",
      "width": "number|null",
      "height": "number|null", 
      "class": "string",
      "priority": "number"
    }
  ]
}
```

## Web Scraping Features

### Image Detection
- Scans for `<img>` tags and CSS background images
- Analyzes image dimensions and aspect ratios
- Prioritizes images based on alt text and CSS classes
- Filters out low-quality or irrelevant images

### Banner Image Criteria
- Aspect ratio > 1.5 (wide images)
- Minimum dimensions: 400x200 pixels
- Priority keywords: banner, hero, header, main, featured, showcase

### Thumbnail Image Criteria  
- Aspect ratio between 0.7-1.4 (roughly square)
- Minimum dimensions: 200x200 pixels
- Priority keywords: icon, logo, app, square

### Fallback Strategy
- If no suitable banner found → Generate with AI
- If no suitable thumbnail found → Generate with AI
- Mixed source when some images scraped, some generated

## AI Generation Features

### Banner Images (1792x1024)
- Premium SaaS marketing style
- Abstract geometric designs
- Professional color schemes
- Space for text overlays
- Perfect-AI Marketplace watermark

### Thumbnail Images (1024x1024)
- Minimal, modern square design
- Abstract geometric or stylized logos
- High contrast for small sizes
- Professional appearance

## Configuration

### Required Environment Variables
```bash
OPENAI_API_KEY=your_openai_api_key
STORAGE_ENDPOINT=your_s3_endpoint
STORAGE_ACCESS_KEY=your_access_key
STORAGE_SECRET_KEY=your_secret_key
STORAGE_BUCKET_NAME=your_bucket_name
```

### S3 Configuration
Images are uploaded to S3 with the following structure:
```
ai-generated/
├── banner/
│   └── {uuid}.png
└── thumbnail/
    └── {uuid}.png
```

## Error Handling

The system gracefully handles errors:
- Web scraping failures → Falls back to AI generation
- AI generation failures → Returns null URLs with error messages
- S3 upload failures → Returns null URLs with error messages
- Network timeouts → Retries with different methods

## Testing

Run the test script to verify functionality:

```bash
node test-image-generation.js
```

This will test:
- Web scraping with a real website (Slack)
- Complete image generation flow
- Fallback behavior when no website provided

## API Usage

### Submit Product for AI Processing
```bash
POST /api/ai-products/submit
Content-Type: application/json

{
  "companyName": "Slack Technologies",
  "websiteUrl": "https://slack.com"
}
```

### Response
```json
{
  "message": "Product submitted successfully for AI processing",
  "success": true,
  "data": {
    "product": { ... },
    "extraction": { ... },
    "categorization": { ... },
    "images": {
      "banner": {
        "url": "https://bucket.s3.amazonaws.com/ai-generated/banner/uuid.png",
        "size": "1792x1024",
        "purpose": "marketplace_listing",
        "source": "web_scraping"
      },
      "thumbnail": {
        "url": "https://bucket.s3.amazonaws.com/ai-generated/thumbnail/uuid.png", 
        "size": "1024x1024",
        "purpose": "app_icon",
        "source": "ai_generated"
      }
    },
    "validation": { ... }
  }
}
```

## Performance Considerations

- Web scraping timeout: 30 seconds
- Puppeteer headless mode for efficiency
- Image validation before S3 upload
- Caching of scraped images metadata
- Graceful degradation on failures

## Security

- User-Agent spoofing for web scraping
- S3 ACL set to public-read for generated images
- Input validation for URLs
- Error message sanitization

## Monitoring

The system logs:
- Image scraping attempts and results
- AI generation progress
- S3 upload status
- Error conditions and fallbacks

Check console output for detailed processing information.

