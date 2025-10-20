# Web Scraping Endpoints

This document describes the dedicated web scraping endpoints available in the API.

## Overview

The web scraping endpoints provide granular control over data extraction from websites. You can extract specific types of data (pricing, about, features, images) or get comprehensive data from multiple URLs.

## Authentication

All endpoints require authentication. Include the Bearer token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Endpoints

### 1. Get URL Variations

**GET** `/api/web-scraping/url-variations`

Get all URL variations that will be tried for a given website.

#### Query Parameters
- `websiteUrl` (required): The base website URL

#### Example Request
```bash
GET /api/web-scraping/url-variations?websiteUrl=https://brevo.com
```

#### Example Response
```json
{
  "success": true,
  "message": "URL variations generated successfully",
  "data": {
    "websiteUrl": "https://brevo.com",
    "variations": {
      "base": "https://brevo.com",
      "pricing": [
        "https://brevo.com/pricing",
        "https://brevo.com/price",
        "https://brevo.com/plan",
        "https://brevo.com/plans"
      ],
      "about": [
        "https://brevo.com/about",
        "https://brevo.com/about-us",
        "https://brevo.com/company"
      ],
      "features": [
        "https://brevo.com/features",
        "https://brevo.com/product",
        "https://brevo.com/solutions"
      ]
    },
    "totalUrls": {
      "pricing": 10,
      "about": 10,
      "features": 8,
      "total": 29
    }
  }
}
```

### 2. Extract Comprehensive Data (DynamoDB Format)

**POST** `/api/web-scraping/extract`

Extract all types of data from multiple URLs and transform to DynamoDB product format.

#### Request Body
```json
{
  "websiteUrl": "https://brevo.com",
  "companyName": "Brevo"  // optional
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Web scraping and transformation completed successfully",
  "data": {
    "platforms": [],
    "status": "approved",
    "seoConfig": {
      "title": "Brevo - All-in-One Marketing Platform",
      "keywords": "brevo, marketing, email, automation",
      "description": "Discover Brevo, the comprehensive marketing platform..."
    },
    "subsubCategoryId": "",
    "longDescription": "The all-in-one marketing platform that helps businesses grow...",
    "supportedLanguages": [],
    "name": "Brevo - The all-in-one marketing platform",
    "image": "",
    "sellerId": "",
    "categoryId": "",
    "payment": {
      "paymentConfig": {},
      "paymentMode": "managed"
    },
    "id": "brevo-abc123",
    "Social": [],
    "operational": {
      "supportConfig": {},
      "monitoring": {},
      "payoutConfig": {}
    },
    "docLink": "",
    "affiliateLink": "",
    "taxLegal": {
      "refundPolicy": {},
      "taxConfig": {},
      "commission": {},
      "compliance": {}
    },
    "marketing": {
      "marketing": {
        "keywords": ["brevo", "marketing", "email", "automation"],
        "privacyPolicy": "Privacy policy available on our website",
        "seoDescription": "Discover Brevo, the comprehensive marketing platform...",
        "videoDemoUrl": "",
        "documentation": "Documentation available on our website",
        "affiliateTrackingId": "",
        "cookieDuration": 30,
        "productLogo": "",
        "termsOfService": "Terms of service available on our website",
        "productWebsite": "https://brevo.com",
        "seoTitle": "Brevo - All-in-One Marketing Platform",
        "supportPortal": "Support available through our website",
        "isAffiliate": false,
        "affiliateBaseUrl": "",
        "testimonials": [],
        "customAffiliateParameters": [],
        "targetAudience": "Business professionals",
        "trustMetrics": {
          "numberOfUsers": 1000,
          "averageRating": 4.5,
          "yearEstablished": 2025
        },
        "awards": ["Industry Leader"],
        "interactiveDemoUrl": "",
        "referralCommission": 0.1,
        "gallery": []
      }
    },
    "basicInfo": {
      "longDescription": "The all-in-one marketing platform that helps businesses grow...",
      "overview": "The all-in-one marketing platform that helps businesses grow...",
      "productId": "brevo-abc123",
      "productStatus": "active",
      "sunsetDate": "",
      "providerCompany": "Brevo",
      "launchDate": "2025-01-15",
      "shortDescription": "Brevo - The all-in-one marketing platform that helps businesses grow",
      "categories": [],
      "productName": "Brevo - The all-in-one marketing platform",
      "slug": "brevo-all-in-one-marketing-platform",
      "tags": ["marketing", "email", "automation"]
    },
    "overview": "The all-in-one marketing platform that helps businesses grow...",
    "slug": "brevo-all-in-one-marketing-platform",
    "subCategoryId": "",
    "createdAt": "2025-01-15T10:30:00.000Z",
    "targetAudience": [],
    "integration": {
      "endpoints": {},
      "auth": {},
      "webhooks": {},
      "slas": {}
    },
    "pricePlans": [],
    "updatedAt": "2025-01-15T10:30:00.000Z",
    "description": "Brevo - The all-in-one marketing platform that helps businesses grow",
    "pricing": {
      "pricingModel": "subscription",
      "baseCurrency": "USD",
      "plans": [
        {
          "id": "1",
          "planId": "free_monthly",
          "name": "Free",
          "frequency": "monthly",
          "basePrice": "0",
          "setupFee": "",
          "isPopular": false,
          "features": ["Email marketing", "SMS", "Basic reporting"]
        },
        {
          "id": "2",
          "planId": "starter_monthly",
          "name": "Starter",
          "frequency": "monthly",
          "basePrice": "25",
          "setupFee": "",
          "isPopular": true,
          "features": ["Everything in Free", "Marketing automation", "A/B testing"]
        }
      ]
    },
    "video": "",
    "urlsAttempted": {
      "pricing": ["https://brevo.com/pricing", "https://brevo.com/price", ...],
      "about": ["https://brevo.com/about", "https://brevo.com/about-us", ...],
      "features": ["https://brevo.com/features", "https://brevo.com/product", ...]
    }
  }
}
```

### 3. Extract Pricing Only

**POST** `/api/web-scraping/extract-pricing`

Extract only pricing data from pricing URLs.

#### Request Body
```json
{
  "websiteUrl": "https://brevo.com",
  "companyName": "Brevo"  // optional
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Pricing extraction completed",
  "data": {
    "websiteUrl": "https://brevo.com",
    "companyName": "Brevo",
    "pricingData": {
      "plans": [
        {
          "name": "Free",
          "price": "$0",
          "features": ["Email marketing", "SMS"]
        },
        {
          "name": "Starter",
          "price": "$25",
          "features": ["Everything in Free", "Marketing automation"]
        }
      ],
      "pricingModel": "subscription",
      "currency": "USD"
    },
    "urlsAttempted": [
      "https://brevo.com/pricing",
      "https://brevo.com/price",
      "https://brevo.com/plan"
    ],
    "success": true
  }
}
```

### 4. Extract About Data Only

**POST** `/api/web-scraping/extract-about`

Extract only about/company information from about URLs.

#### Request Body
```json
{
  "websiteUrl": "https://brevo.com",
  "companyName": "Brevo"  // optional
}
```

#### Example Response
```json
{
  "success": true,
  "message": "About data extraction completed",
  "data": {
    "websiteUrl": "https://brevo.com",
    "companyName": "Brevo",
    "aboutData": {
      "description": "The all-in-one marketing platform...",
      "shortDescription": "Brevo - The all-in-one marketing platform...",
      "companyInfo": "Founded in 2012, Brevo helps businesses...",
      "mission": "...",
      "team": "..."
    },
    "urlsAttempted": [
      "https://brevo.com/about",
      "https://brevo.com/about-us",
      "https://brevo.com/company"
    ],
    "success": true
  }
}
```

### 5. Extract Features Only

**POST** `/api/web-scraping/extract-features`

Extract only product features from features URLs.

#### Request Body
```json
{
  "websiteUrl": "https://brevo.com",
  "companyName": "Brevo"  // optional
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Features extraction completed",
  "data": {
    "websiteUrl": "https://brevo.com",
    "companyName": "Brevo",
    "featuresData": {
      "features": [
        "Email marketing",
        "SMS & WhatsApp",
        "Marketing automation",
        "Landing pages",
        "Analytics & reporting"
      ],
      "benefits": [...],
      "capabilities": [...]
    },
    "urlsAttempted": [
      "https://brevo.com/features",
      "https://brevo.com/product",
      "https://brevo.com/solutions"
    ],
    "success": true
  }
}
```

### 6. Extract Images Only

**POST** `/api/web-scraping/extract-images`

Extract only images from the website.

#### Request Body
```json
{
  "websiteUrl": "https://brevo.com",
  "companyName": "Brevo"  // optional
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Images extraction completed",
  "data": {
    "websiteUrl": "https://brevo.com",
    "companyName": "Brevo",
    "imagesData": {
      "mainBanner": {
        "url": "https://brevo.com/images/hero-banner.jpg",
        "size": "1920x1080",
        "purpose": "marketplace_listing"
      },
      "thumbnail": {
        "url": "https://brevo.com/images/logo.png",
        "size": "512x512",
        "purpose": "app_icon"
      },
      "allImages": [...]
    },
    "success": true
  }
}
```

### 7. Extract and Transform to DynamoDB Product Format

**POST** `/api/web-scraping/extract-product-format`

Extract comprehensive data and transform it to DynamoDB product format with AI-generated marketing content.

#### Request Body
```json
{
  "websiteUrl": "https://brevo.com",
  "companyName": "Brevo"  // optional
}
```

#### Example Response
```json
{
  "success": true,
  "message": "Product data extraction and transformation completed successfully",
  "data": {
    "websiteUrl": "https://brevo.com",
    "companyName": "Brevo",
    "productData": {
      "name": "Brevo - The all-in-one marketing platform",
      "description": "Brevo - The all-in-one marketing platform that helps businesses grow",
      "overview": "The all-in-one marketing platform that helps businesses grow with email marketing, SMS, automation, and powerful analytics tools.",
      "slug": "brevo-all-in-one-marketing-platform",
      "status": "approved",
      "basicInfo": {
        "productName": "Brevo - The all-in-one marketing platform",
        "shortDescription": "Brevo - The all-in-one marketing platform that helps businesses grow",
        "longDescription": "The all-in-one marketing platform that helps businesses grow with email marketing, SMS, automation, and powerful analytics tools.",
        "overview": "The all-in-one marketing platform that helps businesses grow with email marketing, SMS, automation, and powerful analytics tools.",
        "slug": "brevo-all-in-one-marketing-platform",
        "productId": "brevo-abc123",
        "productStatus": "active",
        "providerCompany": "Brevo",
        "launchDate": "2025-01-15",
        "categories": [],
        "tags": ["marketing", "email", "automation"]
      },
      "pricing": {
        "pricingModel": "subscription",
        "baseCurrency": "USD",
        "plans": [
          {
            "id": "1",
            "planId": "free_monthly",
            "name": "Free",
            "frequency": "monthly",
            "basePrice": "0",
            "setupFee": "",
            "isPopular": false,
            "features": ["Email marketing", "SMS", "Basic reporting"]
          },
          {
            "id": "2",
            "planId": "starter_monthly",
            "name": "Starter",
            "frequency": "monthly",
            "basePrice": "25",
            "setupFee": "",
            "isPopular": true,
            "features": ["Everything in Free", "Marketing automation", "A/B testing"]
          }
        ]
      },
      "pricePlans": [...],
      "marketing": {
        "marketing": {
          "keywords": ["brevo", "marketing", "email", "automation"],
          "targetAudience": "Small to medium businesses",
          "seoTitle": "Brevo - All-in-One Marketing Platform for Business Growth",
          "seoDescription": "Discover Brevo, the comprehensive marketing platform with email marketing, SMS, automation, and analytics tools.",
          "privacyPolicy": "Privacy policy available on our website",
          "termsOfService": "Terms of service available on our website",
          "productWebsite": "https://brevo.com",
          "supportPortal": "Support available through our website",
          "documentation": "Documentation available on our website",
          "videoDemoUrl": "",
          "interactiveDemoUrl": "",
          "isAffiliate": false,
          "affiliateBaseUrl": "",
          "affiliateTrackingId": "",
          "referralCommission": 0.1,
          "cookieDuration": 30,
          "trustMetrics": {
            "numberOfUsers": 1000,
            "averageRating": 4.5,
            "yearEstablished": 2025
          },
        "awards": ["Industry Leader"],
        "testimonials": [],
        "gallery": [
          "https://brevo.com/images/logo.png",
          "https://brevo.com/images/hero-banner.jpg",
          "https://brevo.com/images/product-screenshot.png",
          "https://brevo.com/images/dashboard.png",
          "https://brevo.com/images/analytics.png"
        ],
        "customAffiliateParameters": []
        }
      },
      "seoConfig": {
        "title": "Brevo - All-in-One Marketing Platform for Business Growth",
        "keywords": "brevo, marketing platform, email marketing, automation",
        "description": "Discover Brevo, the comprehensive marketing platform with email marketing, SMS, automation, and analytics tools."
      },
      "integration": {
        "endpoints": {},
        "auth": {},
        "webhooks": {},
        "slas": {}
      },
      "operational": {
        "supportConfig": {},
        "monitoring": {},
        "payoutConfig": {}
      },
      "payment": {
        "paymentConfig": {},
        "paymentMode": "managed"
      },
      "taxLegal": {
        "refundPolicy": {},
        "taxConfig": {},
        "commission": {},
        "compliance": {}
      },
      "Social": [],
      "docLink": "",
      "affiliateLink": "",
      "video": "",
      "image": "",
      "sellerId": "",
      "createdAt": "2025-01-15T10:30:00.000Z",
      "updatedAt": "2025-01-15T10:30:00.000Z",
      "urlsAttempted": {
        "pricing": ["https://brevo.com/pricing", "https://brevo.com/price", ...],
        "about": ["https://brevo.com/about", "https://brevo.com/about-us", ...],
        "features": ["https://brevo.com/features", "https://brevo.com/product", ...]
      }
    },
    "scrapedDataSummary": {
      "hasPricingData": true,
      "hasAboutData": true,
      "hasFeaturesData": true,
      "hasImages": true,
      "urlsAttempted": {
        "pricing": 10,
        "about": 10,
        "features": 8
      }
    },
    "transformationMetadata": {
      "transformedAt": "2025-01-15T10:30:00.000Z",
      "hasPricing": true,
      "hasFeatures": true,
      "hasMarketing": true,
      "hasSEO": true
    }
  }
}
```

## Error Responses

All endpoints return consistent error responses:

```json
{
  "success": false,
  "message": "Error description",
  "data": null
}
```

Common error codes:
- `400` - Bad Request (invalid URL, missing parameters)
- `401` - Unauthorized (invalid or missing token)
- `500` - Internal Server Error (scraping failed)

## Testing

Run the test script to verify all endpoints:

```bash
node test-web-scraping-endpoints.js
```

Test DynamoDB product format:

```bash
node test-dynamodb-product-format.js
```

Test updated extract endpoint:

```bash
node test-updated-extract-endpoint.js
```

Test enhanced image extraction:

```bash
node test-enhanced-image-extraction.js
```

Test marketing gallery images:

```bash
node test-marketing-gallery-images.js
```

## Use Cases

1. **Comprehensive Data Extraction**: Use `/extract` for full product data
2. **Specific Data Types**: Use individual endpoints for targeted extraction
3. **URL Planning**: Use `/url-variations` to see what URLs will be tried
4. **Debugging**: Use individual endpoints to troubleshoot specific data types
5. **Performance**: Use specific endpoints for faster, targeted scraping
6. **DynamoDB Integration**: Use `/extract-product-format` for ready-to-insert product data
7. **AI + Web Scraping**: Combine web scraping with AI-generated marketing content
8. **Enhanced Image Extraction**: Capture ALL images including logos with intelligent categorization
9. **Logo Detection**: Automatic logo identification and prioritization
10. **Image Categorization**: Automatic sorting into logos, banners, icons, and content images
11. **Marketing Gallery**: All images placed in marketing.marketing.gallery for DynamoDB compatibility

## Integration with AI Products

These endpoints work alongside the AI product submission endpoint (`/api/ai-products/submit`). The AI endpoint uses the same web scraping functionality internally, but these dedicated endpoints give you direct access to the scraping capabilities.
