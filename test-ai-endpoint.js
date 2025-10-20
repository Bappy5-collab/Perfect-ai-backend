#!/usr/bin/env node

/**
 * Test AI Product Submission Endpoint
 * This script tests the AI product submission with proper authentication
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testAIProductSubmission() {
    console.log('🤖 Testing AI Product Submission...\n');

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

        // Step 2: Submit product for AI processing
        console.log('\n2️⃣ Submitting product for AI processing...');
        const productData = {
            companyName: 'Slack Technologies',
            websiteUrl: 'https://slack.com'
        };

        console.log('📤 Request data:', JSON.stringify(productData, null, 2));
        console.log('⏳ Processing (this may take 1-2 minutes)...');

        const aiResponse = await axios.post(`${BASE_URL}/api/ai-products/submit`, productData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 120000 // 2 minutes timeout
        });

        console.log('\n✅ AI Processing completed!');
        console.log('📊 Response status:', aiResponse.status);
        console.log('📋 Full response:');
        console.log(JSON.stringify(aiResponse.data, null, 2));

        // Step 3: Get the product status
        if (aiResponse.data.data && aiResponse.data.data.product && aiResponse.data.data.product.id) {
            const productId = aiResponse.data.data.product.id;
            console.log('\n3️⃣ Getting product status...');
            
            const statusResponse = await axios.get(`${BASE_URL}/api/ai-products/${productId}/status`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            console.log('📊 Status response:');
            console.log(JSON.stringify(statusResponse.data, null, 2));
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        if (error.response) {
            console.error('📊 Response data:', JSON.stringify(error.response.data, null, 2));
            console.error('📊 Response status:', error.response.status);
        }
    }
}

// Run the test
if (require.main === module) {
    testAIProductSubmission();
}

module.exports = { testAIProductSubmission };

