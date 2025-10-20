#!/usr/bin/env node

/**
 * Test AI Product Submission without S3 (temporary workaround)
 * This script tests the AI processing without image generation
 */

require('module-alias/register');
const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testAIWithoutS3() {
    console.log('🤖 Testing AI Product Submission (without S3)...\n');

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

        // Step 2: Test with a simple product that might not need images
        console.log('\n2️⃣ Testing AI processing...');
        const productData = {
            companyName: 'Test Company',
            websiteUrl: 'https://example.com'
        };

        console.log('📤 Request data:', JSON.stringify(productData, null, 2));
        console.log('⏳ Processing...');

        const aiResponse = await axios.post(`${BASE_URL}/api/ai-products/submit`, productData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 30000 // 30 seconds timeout
        });

        console.log('\n✅ AI Processing completed!');
        console.log('📊 Response status:', aiResponse.status);
        console.log('📋 Full response:');
        console.log(JSON.stringify(aiResponse.data, null, 2));

    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('📊 Response data:', JSON.stringify(error.response.data, null, 2));
            console.error('📊 Response status:', error.response.status);
        }
        if (error.code === 'ECONNABORTED') {
            console.log('\n💡 The request timed out. This might be due to:');
            console.log('   - Missing S3 configuration');
            console.log('   - OpenAI API issues');
            console.log('   - Network connectivity problems');
        }
    }
}

// Run the test
if (require.main === module) {
    testAIWithoutS3();
}

module.exports = { testAIWithoutS3 };

