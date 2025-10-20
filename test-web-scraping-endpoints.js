#!/usr/bin/env node

/**
 * Test Web Scraping Endpoints
 * This script tests the dedicated web scraping endpoints
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testWebScrapingEndpoints() {
    console.log('🔍 Testing Web Scraping Endpoints...\n');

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

        const headers = {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        };

        // Step 2: Test URL variations endpoint
        console.log('\n2️⃣ Testing URL variations endpoint...');
        const urlVariationsResponse = await axios.get(`${BASE_URL}/api/web-scraping/url-variations?websiteUrl=https://brevo.com`, {
            headers
        });

        if (urlVariationsResponse.data.success) {
            console.log('✅ URL variations retrieved successfully');
            const data = urlVariationsResponse.data.data;
            console.log(`   Website: ${data.websiteUrl}`);
            console.log(`   Pricing URLs: ${data.totalUrls.pricing}`);
            console.log(`   About URLs: ${data.totalUrls.about}`);
            console.log(`   Features URLs: ${data.totalUrls.features}`);
            console.log(`   Total URLs: ${data.totalUrls.total}`);
        }

        // Step 3: Test comprehensive data extraction
        console.log('\n3️⃣ Testing comprehensive data extraction...');
        const comprehensiveResponse = await axios.post(`${BASE_URL}/api/web-scraping/extract`, {
            websiteUrl: 'https://brevo.com',
            companyName: 'Brevo'
        }, { headers });

        if (comprehensiveResponse.data.success) {
            console.log('✅ Comprehensive data extraction completed');
            const data = comprehensiveResponse.data.data;
            console.log(`   Website: ${data.websiteUrl}`);
            console.log(`   Company: ${data.companyName}`);
            console.log(`   Pricing Data: ${data.summary.hasPricingData ? '✅ Found' : '❌ Not found'}`);
            console.log(`   About Data: ${data.summary.hasAboutData ? '✅ Found' : '❌ Not found'}`);
            console.log(`   Features Data: ${data.summary.hasFeaturesData ? '✅ Found' : '❌ Not found'}`);
            console.log(`   Images: ${data.summary.hasImages ? '✅ Found' : '❌ Not found'}`);
            console.log(`   Short Description: ${data.summary.hasShortDescription ? '✅ Found' : '❌ Not found'}`);
        }

        // Step 4: Test pricing extraction only
        console.log('\n4️⃣ Testing pricing extraction only...');
        const pricingResponse = await axios.post(`${BASE_URL}/api/web-scraping/extract-pricing`, {
            websiteUrl: 'https://brevo.com',
            companyName: 'Brevo'
        }, { headers });

        if (pricingResponse.data.success) {
            console.log('✅ Pricing extraction completed');
            const data = pricingResponse.data.data;
            console.log(`   Success: ${data.success}`);
            console.log(`   URLs Attempted: ${data.urlsAttempted.length}`);
            if (data.pricingData) {
                console.log(`   Plans Found: ${data.pricingData.plans?.length || 0}`);
                console.log(`   Currency: ${data.pricingData.currency || 'Not specified'}`);
            }
        }

        // Step 5: Test about extraction only
        console.log('\n5️⃣ Testing about extraction only...');
        const aboutResponse = await axios.post(`${BASE_URL}/api/web-scraping/extract-about`, {
            websiteUrl: 'https://brevo.com',
            companyName: 'Brevo'
        }, { headers });

        if (aboutResponse.data.success) {
            console.log('✅ About extraction completed');
            const data = aboutResponse.data.data;
            console.log(`   Success: ${data.success}`);
            console.log(`   URLs Attempted: ${data.urlsAttempted.length}`);
            if (data.aboutData) {
                console.log(`   Description: ${data.aboutData.description ? 'Found' : 'Not found'}`);
                console.log(`   Short Description: ${data.aboutData.shortDescription ? 'Found' : 'Not found'}`);
                if (data.aboutData.shortDescription) {
                    console.log(`   Short Description: "${data.aboutData.shortDescription}"`);
                }
            }
        }

        // Step 6: Test features extraction only
        console.log('\n6️⃣ Testing features extraction only...');
        const featuresResponse = await axios.post(`${BASE_URL}/api/web-scraping/extract-features`, {
            websiteUrl: 'https://brevo.com',
            companyName: 'Brevo'
        }, { headers });

        if (featuresResponse.data.success) {
            console.log('✅ Features extraction completed');
            const data = featuresResponse.data.data;
            console.log(`   Success: ${data.success}`);
            console.log(`   URLs Attempted: ${data.urlsAttempted.length}`);
            if (data.featuresData) {
                console.log(`   Features Found: ${data.featuresData.features?.length || 0}`);
            }
        }

        // Step 7: Test images extraction only
        console.log('\n7️⃣ Testing images extraction only...');
        const imagesResponse = await axios.post(`${BASE_URL}/api/web-scraping/extract-images`, {
            websiteUrl: 'https://brevo.com',
            companyName: 'Brevo'
        }, { headers });

        if (imagesResponse.data.success) {
            console.log('✅ Images extraction completed');
            const data = imagesResponse.data.data;
            console.log(`   Success: ${data.success}`);
            if (data.imagesData) {
                console.log(`   Main Banner: ${data.imagesData.mainBanner ? 'Found' : 'Not found'}`);
                console.log(`   Thumbnail: ${data.imagesData.thumbnail ? 'Found' : 'Not found'}`);
                console.log(`   Total Images: ${data.imagesData.allImages?.length || 0}`);
            }
        }

        console.log('\n🎉 Web Scraping Endpoints test completed!');
        console.log('\n📊 Available Endpoints:');
        console.log('   GET  /api/web-scraping/url-variations - Get URL variations');
        console.log('   POST /api/web-scraping/extract - Extract comprehensive data');
        console.log('   POST /api/web-scraping/extract-pricing - Extract pricing only');
        console.log('   POST /api/web-scraping/extract-about - Extract about only');
        console.log('   POST /api/web-scraping/extract-features - Extract features only');
        console.log('   POST /api/web-scraping/extract-images - Extract images only');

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
    testWebScrapingEndpoints();
}

module.exports = { testWebScrapingEndpoints };
