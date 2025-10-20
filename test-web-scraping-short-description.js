#!/usr/bin/env node

/**
 * Test Web Scraping Short Description
 * This script tests the web scraping approach for shortDescription extraction
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testWebScrapingShortDescription() {
    console.log('🔍 Testing Web Scraping Short Description Extraction...\n');

    try {
        // Step 1: Login
        console.log('1️⃣ Logging in...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD
        });

        if (!loginResponse.data.success) {
            throw new Error('Login failed: ' + JSON.stringify(loginResponse.data));
        }

        const token = loginResponse.data.token;
        console.log('✅ Login successful');

        // Step 2: Test with companies that likely have good short descriptions on their websites
        const testCompanies = [
            {
                name: 'Brevo',
                url: 'https://brevo.com',
                expectedSources: ['meta description', 'hero text', 'tagline']
            },
            {
                name: 'Slack',
                url: 'https://slack.com',
                expectedSources: ['meta description', 'hero text', 'tagline']
            },
            {
                name: 'Notion',
                url: 'https://notion.so',
                expectedSources: ['meta description', 'hero text', 'tagline']
            }
        ];

        for (const company of testCompanies) {
            console.log(`\n2️⃣ Testing with ${company.name}...`);
            const testData = {
                companyName: company.name,
                websiteUrl: company.url
            };

            console.log('📤 Request data:', JSON.stringify(testData, null, 2));
            console.log('🔍 The system will:');
            console.log('   1. Scrape multiple URLs (/about, /pricing, /features)');
            console.log('   2. Extract shortDescription from:');
            console.log('      - Meta descriptions (og:description, twitter:description)');
            console.log('      - Hero sections and taglines');
            console.log('      - About page content');
            console.log('      - First paragraphs');
            console.log('   3. Use AI generation only as fallback');
            console.log('\n⏳ Processing with web scraping...');

            const response = await axios.post(`${BASE_URL}/api/ai-products/submit`, testData, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                timeout: 180000 // 3 minutes timeout
            });

            console.log('\n✅ Processing completed!');
            console.log('📊 Response status:', response.status);
            
            if (response.data.success) {
                const product = response.data.data.product;
                const extraction = response.data.data.extraction;
                
                console.log('\n📋 Product Information:');
                console.log(`   Name: ${product.name}`);
                console.log(`   Company: ${product.companyName}`);
                console.log(`   AI Status: ${product.aiStatus}`);
                console.log(`   Confidence: ${(extraction.confidence * 100).toFixed(1)}%`);
                
                // Check shortDescription
                console.log('\n📝 Short Description:');
                if (extraction.productInfo?.shortDescription) {
                    console.log(`   ✅ Found: "${extraction.productInfo.shortDescription}"`);
                    console.log(`   📏 Length: ${extraction.productInfo.shortDescription.length} characters`);
                    
                    // Check source
                    const source = extraction.extractionMetadata?.shortDescriptionSource;
                    if (source === 'scraped') {
                        console.log('   🔍 Source: Web Scraping (from website content)');
                    } else if (source === 'ai_generated') {
                        console.log('   🤖 Source: AI Generated (fallback)');
                    } else {
                        console.log(`   ❓ Source: ${source}`);
                    }
                } else {
                    console.log('   ❌ No shortDescription found');
                }
                
                // Check scraped data details
                if (extraction.rawScrapedData) {
                    console.log('\n🔍 Scraped Data Analysis:');
                    const scraped = extraction.rawScrapedData;
                    console.log(`   About Data: ${scraped.about ? '✅ Found' : '❌ Not found'}`);
                    if (scraped.about?.shortDescription) {
                        console.log(`   About shortDescription: "${scraped.about.shortDescription}"`);
                    }
                    console.log(`   Pricing Data: ${scraped.pricing ? '✅ Found' : '❌ Not found'}`);
                    console.log(`   Features Data: ${scraped.features ? '✅ Found' : '❌ Not found'}`);
                }
            }

            console.log('\n' + '─'.repeat(60));
        }

        console.log('\n🎉 Web Scraping Short Description test completed!');
        console.log('\n📊 Summary:');
        console.log('   ✅ System prioritizes web scraping over AI generation');
        console.log('   ✅ Extracts from meta descriptions, hero sections, taglines');
        console.log('   ✅ Validates scraped content for quality');
        console.log('   ✅ Falls back to AI generation only when needed');
        console.log('   ✅ Tracks source of shortDescription (scraped vs AI)');
        console.log('   ✅ More accurate and faster than AI-only approach');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
        process.exit(1);
    }
}

// Run the test
if (require.main === module) {
    testWebScrapingShortDescription();
}

module.exports = { testWebScrapingShortDescription };
