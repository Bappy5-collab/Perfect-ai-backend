# Enhanced AI Scraping with Automatic URL Variations

## Overview

The AI product submission endpoint (`/api/ai-products/submit`) now automatically tries multiple URL variations to extract comprehensive product data. When you submit a base URL like `https://brevo.com`, the system will automatically try pricing, about, and features pages.

## How It Works

### 1. Simple API Call
You only need to provide the base website URL:

```json
{
  "companyName": "Brevo",
  "websiteUrl": "https://brevo.com"
}
```

### 2. Automatic URL Generation
The system automatically generates and tries these URL variations:

**Pricing URLs:**
- `https://brevo.com/pricing`
- `https://brevo.com/price`
- `https://brevo.com/plan`
- `https://brevo.com/plans`
- `https://brevo.com/pricing-plans`
- And more...

**About URLs:**
- `https://brevo.com/about`
- `https://brevo.com/about-us`
- `https://brevo.com/company`
- `https://brevo.com/our-story`
- `https://brevo.com/team`
- And more...

**Features URLs:**
- `https://brevo.com/features`
- `https://brevo.com/product`
- `https://brevo.com/solutions`
- `https://brevo.com/capabilities`
- And more...

### 3. Intelligent Data Extraction
The system:
1. **Tries each URL** until it finds valid data
2. **Extracts pricing information** from pricing pages
3. **Extracts company descriptions** from about pages
4. **Extracts product features** from features pages
5. **Combines all data** using AI to create structured product information

## Example with Brevo

Based on the [Brevo pricing page](https://www.brevo.com/pricing/), when you submit:

```json
{
  "companyName": "Brevo",
  "websiteUrl": "https://brevo.com"
}
```

The system will:
1. Try `https://brevo.com/pricing` and find comprehensive pricing data
2. Try `https://brevo.com/about` and find company information
3. Try `https://brevo.com/features` and find product features
4. Combine all data into structured product information

## Response Format

The response includes detailed information about what was found:

```json
{
  "success": true,
  "data": {
    "product": {
      "name": "Brevo",
      "companyName": "Brevo",
      "website": "https://brevo.com",
      "aiStatus": "auto_approved"
    },
    "extraction": {
      "pricing": {
        "model": "subscription",
        "currency": "USD",
        "tiers": [
          {
            "name": "Free",
            "monthlyPrice": 0,
            "features": ["Email marketing", "SMS", "Basic reporting"]
          },
          {
            "name": "Starter",
            "monthlyPrice": 25,
            "features": ["Everything in Free", "Marketing automation", "A/B testing"]
          }
        ]
      },
      "rawScrapedData": {
        "pricing": { /* detailed pricing data */ },
        "about": { /* company information */ },
        "features": { /* product features */ },
        "urlsAttempted": {
          "pricing": ["https://brevo.com/pricing", "https://brevo.com/price", ...],
          "about": ["https://brevo.com/about", "https://brevo.com/about-us", ...],
          "features": ["https://brevo.com/features", "https://brevo.com/product", ...]
        }
      }
    }
  }
}
```

## Benefits

1. **No Manual URL Specification**: Just provide the base URL
2. **Comprehensive Data**: Automatically finds pricing, about, and features pages
3. **Intelligent Fallbacks**: If one URL doesn't work, tries alternatives
4. **Structured Output**: AI processes all data into clean, structured format
5. **Transparency**: Shows exactly which URLs were tried and what data was found
6. **AI-Generated Short Descriptions**: Automatically generates compelling shortDescription when missing

## Short Description Extraction

The system now automatically extracts `shortDescription` from websites using web scraping, with AI generation as fallback:

### How It Works
1. **Web Scraping Priority**: First tries to extract from website content
2. **Multiple Sources**: Checks various HTML elements:
   - Meta descriptions (`og:description`, `twitter:description`)
   - Hero sections and taglines
   - About page content
   - First paragraphs
   - Headlines and subtitles
3. **AI Fallback**: Only generates with AI if scraping fails
4. **Quality Validation**: Ensures extracted text is appropriate (20-300 chars)

### Extraction Sources (in priority order)
- `meta[name="description"]` - SEO meta description
- `meta[property="og:description"]` - Open Graph description
- `meta[name="twitter:description"]` - Twitter description
- `[class*="tagline"]` - Tagline elements
- `[class*="hero"] p` - Hero section paragraphs
- `h1 + p` - First paragraph after main heading
- `main p:first` - First paragraph in main content

### Example
```json
{
  "productInfo": {
    "shortDescription": "Brevo - The all-in-one marketing platform that helps businesses grow with email marketing, SMS, automation, and powerful analytics tools."
  },
  "extractionMetadata": {
    "shortDescriptionSource": "scraped"
  }
}
```

### Source Tracking
- `"scraped"` - Extracted from website content
- `"ai_generated"` - Generated by AI as fallback
- `"missing"` - No shortDescription found

## Testing

Run the demo to see URL variations:

```bash
node demo-url-variations.js
```

Test shortDescription extraction:

```bash
node test-web-scraping-short-description.js
```

Test shortDescription generation (AI fallback):

```bash
node test-short-description-generation.js
```

Test with Brevo example:

```bash
node test-brevo-example.js
```

Test with multiple companies:

```bash
node test-enhanced-ai-scraping.js
```

## Technical Implementation

- **URLGeneratorService**: Generates URL variations
- **WebScraperService**: Scrapes data from multiple URLs
- **ExtractService**: Processes scraped data with AI
- **Parallel Processing**: Tries multiple URLs simultaneously for efficiency

The system is designed to be robust and handle various website structures while providing comprehensive product data extraction.
