#!/usr/bin/env node

/**
 * Demo URL Variations Generator
 * This script demonstrates how the system automatically generates URL variations
 */

const URLGeneratorService = require('./services/ai/urlGenerator');

function demonstrateUrlVariations() {
    console.log('🔗 URL Variations Generator Demo\n');

    // Test with different base URLs
    const testUrls = [
        'https://brevo.com',
        'https://slack.com',
        'https://notion.so',
        'https://stripe.com',
        'https://github.com'
    ];

    testUrls.forEach((baseUrl, index) => {
        console.log(`${index + 1}. Testing with: ${baseUrl}`);
        console.log('─'.repeat(50));
        
        const variations = URLGeneratorService.generateUrlVariations(baseUrl);
        
        console.log('📊 Pricing URLs that will be tried:');
        variations.pricing.forEach((url, i) => {
            console.log(`   ${i + 1}. ${url}`);
        });
        
        console.log('\nℹ️  About URLs that will be tried:');
        variations.about.forEach((url, i) => {
            console.log(`   ${i + 1}. ${url}`);
        });
        
        console.log('\n⚡ Features URLs that will be tried:');
        variations.features.forEach((url, i) => {
            console.log(`   ${i + 1}. ${url}`);
        });
        
        console.log('\n' + '='.repeat(60) + '\n');
    });

    console.log('🎯 How it works:');
    console.log('1. User submits: { "companyName": "Brevo", "websiteUrl": "https://brevo.com" }');
    console.log('2. System automatically generates URL variations:');
    console.log('   - https://brevo.com/pricing');
    console.log('   - https://brevo.com/about');
    console.log('   - https://brevo.com/features');
    console.log('   - And many more...');
    console.log('3. System tries each URL to find the best data');
    console.log('4. Combines all found data into structured product information');
    console.log('\n✅ No need to manually specify /pricing or /about - it\'s automatic!');
}

// Run the demo
if (require.main === module) {
    demonstrateUrlVariations();
}

module.exports = { demonstrateUrlVariations };
