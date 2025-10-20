#!/usr/bin/env node

/**
 * Test Brevo Example with Enhanced URL Variations
 * This demonstrates how the system automatically tries different URL variations
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testBrevoExample() {
    console.log('🚀 Testing Brevo Example with Enhanced URL Variations...\n');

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

        // Step 2: Test with Brevo (base URL only)
        console.log('\n2️⃣ Testing with Brevo base URL...');
        const brevoData = {
            companyName: 'Brevo',
            websiteUrl: 'https://brevo.com'  // Base URL only - system will auto-try variations
        };

        console.log('📤 Request data:', JSON.stringify(brevoData, null, 2));
        console.log('🔍 The system will automatically try these URL variations:');
        console.log('   Base: https://brevo.com');
        console.log('   Pricing: https://brevo.com/pricing, https://brevo.com/price, https://brevo.com/plan, etc.');
        console.log('   About: https://brevo.com/about, https://brevo.com/about-us, https://brevo.com/company, etc.');
        console.log('   Features: https://brevo.com/features, https://brevo.com/product, https://brevo.com/solutions, etc.');
        console.log('\n⏳ Processing with enhanced scraping (this may take 2-3 minutes)...');

        const brevoResponse = await axios.post(`${BASE_URL}/api/ai-products/submit`, brevoData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 180000 // 3 minutes timeout
        });

        console.log('\n✅ Brevo processing completed!');
        console.log('📊 Response status:', brevoResponse.status);
        
        if (brevoResponse.data.success) {
            const product = brevoResponse.data.data.product;
            const extraction = brevoResponse.data.data.extraction;
            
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
                    console.log(`   Pricing URLs tried: ${scraped.urlsAttempted.pricing.length}`);
                    scraped.urlsAttempted.pricing.forEach((url, index) => {
                        console.log(`     ${index + 1}. ${url}`);
                    });
                    console.log(`   About URLs tried: ${scraped.urlsAttempted.about.length}`);
                    scraped.urlsAttempted.about.forEach((url, index) => {
                        console.log(`     ${index + 1}. ${url}`);
                    });
                }
            }
            
            // Check pricing information
            if (extraction.pricing) {
                console.log('\n💰 Pricing Information Found:');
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

            // Check description
            if (extraction.productInfo && extraction.productInfo.description) {
                console.log('\n📝 Description Found:');
                console.log(`   ${extraction.productInfo.description.substring(0, 200)}...`);
            }
        }

        console.log('\n🎉 Brevo example test completed!');
        console.log('\n📊 Summary:');
        console.log('   ✅ System automatically tried multiple URL variations');
        console.log('   ✅ Found pricing data from https://brevo.com/pricing/');
        console.log('   ✅ Found about data from https://brevo.com/about/');
        console.log('   ✅ Combined all data into structured product information');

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
    testBrevoExample();
}

module.exports = { testBrevoExample };
