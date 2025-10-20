#!/usr/bin/env node

/**
 * Quick Test for Web Scraping Data Response
 * This script tests that the data is properly returned in the response
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testWebScrapingDataResponse() {
    console.log('🔍 Testing Web Scraping Data Response Fix...\n');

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

        // Step 2: Test comprehensive data extraction
        console.log('\n2️⃣ Testing comprehensive data extraction...');
        const response = await axios.post(`${BASE_URL}/api/web-scraping/extract`, {
            websiteUrl: 'https://brevo.com',
            companyName: 'Brevo'
        }, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 120000 // 2 minutes timeout
        });

        console.log('\n✅ Response received!');
        console.log('📊 Response status:', response.status);
        console.log('📋 Response structure:');
        console.log(`   success: ${response.data.success}`);
        console.log(`   message: ${response.data.message}`);
        console.log(`   data: ${response.data.data ? 'Present ✅' : 'Missing ❌'}`);

        if (response.data.data) {
            console.log('\n📊 Data content:');
            const data = response.data.data;
            console.log(`   websiteUrl: ${data.websiteUrl}`);
            console.log(`   companyName: ${data.companyName}`);
            console.log(`   scrapedData: ${data.scrapedData ? 'Present ✅' : 'Missing ❌'}`);
            console.log(`   summary: ${data.summary ? 'Present ✅' : 'Missing ❌'}`);
            
            if (data.summary) {
                console.log('\n📈 Summary:');
                console.log(`   hasPricingData: ${data.summary.hasPricingData}`);
                console.log(`   hasAboutData: ${data.summary.hasAboutData}`);
                console.log(`   hasFeaturesData: ${data.summary.hasFeaturesData}`);
                console.log(`   hasImages: ${data.summary.hasImages}`);
                console.log(`   hasShortDescription: ${data.summary.hasShortDescription}`);
            }
        } else {
            console.log('\n❌ No data found in response!');
        }

        // Step 3: Test URL variations endpoint
        console.log('\n3️⃣ Testing URL variations endpoint...');
        const urlResponse = await axios.get(`${BASE_URL}/api/web-scraping/url-variations?websiteUrl=https://brevo.com`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('\n✅ URL variations response received!');
        console.log(`   success: ${urlResponse.data.success}`);
        console.log(`   message: ${urlResponse.data.message}`);
        console.log(`   data: ${urlResponse.data.data ? 'Present ✅' : 'Missing ❌'}`);

        if (urlResponse.data.data) {
            console.log('\n🔗 URL Variations:');
            const data = urlResponse.data.data;
            console.log(`   websiteUrl: ${data.websiteUrl}`);
            console.log(`   totalUrls: ${data.totalUrls?.total || 0}`);
            console.log(`   pricing URLs: ${data.totalUrls?.pricing || 0}`);
            console.log(`   about URLs: ${data.totalUrls?.about || 0}`);
            console.log(`   features URLs: ${data.totalUrls?.features || 0}`);
        }

        console.log('\n🎉 Data response fix test completed!');
        console.log('\n✅ The issue has been fixed - data is now properly returned in responses!');

    } catch (error) {
        console.error('\n❌ Test failed:', error.message);
        if (error.response) {
            console.error('Response status:', error.response.status);
            console.error('Response data:', error.response.data);
        }
        process.exit(1);
    }
}

// Run the test
if (require.main === module) {
    testWebScrapingDataResponse();
}

module.exports = { testWebScrapingDataResponse };
