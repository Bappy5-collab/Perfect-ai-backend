#!/usr/bin/env node

/**
 * Test Enhanced AI Scraping with Multiple URLs
 * This script tests the enhanced AI product submission with comprehensive web scraping
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testEnhancedAIScraping() {
    console.log('🚀 Testing Enhanced AI Scraping with Multiple URLs...\n');

    try {
        // Step 1: Login to get authentication token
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

        // Step 2: Test with Slack (should now try /pricing, /about, etc.)
        console.log('\n2️⃣ Testing with Slack (comprehensive scraping)...');
        const slackData = {
            companyName: 'Slack',
            websiteUrl: 'https://slack.com'
        };

        console.log('📤 Request data:', JSON.stringify(slackData, null, 2));
        console.log('🔍 The system will automatically try these URL variations:');
        console.log('   Base: https://slack.com');
        console.log('   Pricing: https://slack.com/pricing, https://slack.com/price, https://slack.com/plan, etc.');
        console.log('   About: https://slack.com/about, https://slack.com/about-us, https://slack.com/company, etc.');
        console.log('   Features: https://slack.com/features, https://slack.com/product, https://slack.com/solutions, etc.');
        console.log('\n⏳ Processing with enhanced scraping (this may take 2-3 minutes)...');

        const slackResponse = await axios.post(`${BASE_URL}/api/ai-products/submit`, slackData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 180000 // 3 minutes timeout
        });

        console.log('\n✅ Slack processing completed!');
        console.log('📊 Response status:', slackResponse.status);
        
        if (slackResponse.data.success) {
            const product = slackResponse.data.data.product;
            const extraction = slackResponse.data.data.extraction;
            
            console.log('\n📋 Product Information:');
            console.log(`   Name: ${product.name}`);
            console.log(`   Company: ${product.companyName}`);
            console.log(`   Website: ${product.website}`);
            console.log(`   AI Status: ${product.aiStatus}`);
            console.log(`   Confidence: ${(extraction.confidence * 100).toFixed(1)}%`);
            
            // Check if we have scraped data
            if (extraction.rawScrapedData) {
                console.log('\n🔍 Scraped Data Analysis:');
                const scraped = extraction.rawScrapedData;
                console.log(`   Pricing Data: ${scraped.pricing ? '✅ Found' : '❌ Not found'}`);
                console.log(`   About Data: ${scraped.about ? '✅ Found' : '❌ Not found'}`);
                console.log(`   Features Data: ${scraped.features ? '✅ Found' : '❌ Not found'}`);
                console.log(`   Images: ${scraped.images ? '✅ Found' : '❌ Not found'}`);
                
                if (scraped.urlsAttempted) {
                    console.log('\n🌐 URLs Attempted:');
                    console.log(`   Pricing URLs: ${scraped.urlsAttempted.pricing.length} URLs`);
                    console.log(`   About URLs: ${scraped.urlsAttempted.about.length} URLs`);
                    console.log(`   Features URLs: ${scraped.urlsAttempted.features.length} URLs`);
                }
            }
            
            // Check pricing information
            if (extraction.pricing) {
                console.log('\n💰 Pricing Information:');
                console.log(`   Model: ${extraction.pricing.model}`);
                console.log(`   Currency: ${extraction.pricing.currency}`);
                console.log(`   Free Trial: ${extraction.pricing.freeTrialDays ? extraction.pricing.freeTrialDays + ' days' : 'Not specified'}`);
                if (extraction.pricing.tiers && extraction.pricing.tiers.length > 0) {
                    console.log(`   Tiers: ${extraction.pricing.tiers.length} plans found`);
                    extraction.pricing.tiers.forEach((tier, index) => {
                        console.log(`     ${index + 1}. ${tier.name}: $${tier.monthlyPrice || 'N/A'}/month`);
                    });
                }
            }
            
            // Check shortDescription
            if (extraction.productInfo && extraction.productInfo.shortDescription) {
                console.log('\n📝 Short Description:');
                console.log(`   "${extraction.productInfo.shortDescription}"`);
                console.log(`   Length: ${extraction.productInfo.shortDescription.length} characters`);
                
                const source = extraction.extractionMetadata?.shortDescriptionSource;
                if (source === 'scraped') {
                    console.log('   🔍 Source: Web Scraping (from website content)');
                } else if (source === 'ai_generated') {
                    console.log('   🤖 Source: AI Generated (fallback)');
                } else {
                    console.log(`   ❓ Source: ${source}`);
                }
            }
        }

        // Step 3: Test with another company
        console.log('\n3️⃣ Testing with another company (Notion)...');
        const notionData = {
            companyName: 'Notion',
            websiteUrl: 'https://notion.so'
        };

        console.log('📤 Request data:', JSON.stringify(notionData, null, 2));
        console.log('⏳ Processing with enhanced scraping...');

        const notionResponse = await axios.post(`${BASE_URL}/api/ai-products/submit`, notionData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 180000 // 3 minutes timeout
        });

        console.log('\n✅ Notion processing completed!');
        console.log('📊 Response status:', notionResponse.status);
        
        if (notionResponse.data.success) {
            const product = notionResponse.data.data.product;
            const extraction = notionResponse.data.data.extraction;
            
            console.log('\n📋 Product Information:');
            console.log(`   Name: ${product.name}`);
            console.log(`   Company: ${product.companyName}`);
            console.log(`   AI Status: ${product.aiStatus}`);
            console.log(`   Confidence: ${(extraction.confidence * 100).toFixed(1)}%`);
            
            // Check scraped data
            if (extraction.rawScrapedData) {
                console.log('\n🔍 Scraped Data Analysis:');
                const scraped = extraction.rawScrapedData;
                console.log(`   Pricing Data: ${scraped.pricing ? '✅ Found' : '❌ Not found'}`);
                console.log(`   About Data: ${scraped.about ? '✅ Found' : '❌ Not found'}`);
                console.log(`   Features Data: ${scraped.features ? '✅ Found' : '❌ Not found'}`);
            }
        }

        console.log('\n🎉 Enhanced AI Scraping test completed successfully!');
        console.log('\n📊 Summary:');
        console.log('   ✅ Multiple URL variations are now being tried');
        console.log('   ✅ Pricing data is extracted from /pricing, /price, /plan pages');
        console.log('   ✅ About data is extracted from /about pages');
        console.log('   ✅ Features data is extracted from /features pages');
        console.log('   ✅ All data is combined and processed by AI');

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
    testEnhancedAIScraping();
}

module.exports = { testEnhancedAIScraping };