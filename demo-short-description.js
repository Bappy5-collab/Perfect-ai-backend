#!/usr/bin/env node

/**
 * Demo Short Description Generation
 * This script demonstrates how the system generates shortDescription with AI
 */

const ExtractService = require('./services/ai/extractService');

async function demonstrateShortDescriptionGeneration() {
    console.log('📝 Short Description Generation Demo\n');

    try {
        // Simulate a product with missing shortDescription
        const mockScrapedData = {
            pricing: {
                model: 'subscription',
                currency: 'USD',
                tiers: [
                    { name: 'Free', monthlyPrice: 0 },
                    { name: 'Pro', monthlyPrice: 15 },
                    { name: 'Business', monthlyPrice: 25 }
                ]
            },
            about: {
                description: 'A powerful communication platform that brings teams together with messaging, file sharing, and collaboration tools.',
                companyInfo: 'Founded in 2013, Slack has revolutionized workplace communication.'
            },
            features: {
                features: [
                    'Real-time messaging',
                    'File sharing',
                    'Video calls',
                    'Integration with 2000+ apps',
                    'Advanced search',
                    'Customizable notifications'
                ]
            }
        };

        console.log('🎯 Simulating product data extraction...');
        console.log('📊 Scraped Data Available:');
        console.log(`   Pricing: ${mockScrapedData.pricing ? '✅' : '❌'}`);
        console.log(`   About: ${mockScrapedData.about ? '✅' : '❌'}`);
        console.log(`   Features: ${mockScrapedData.features ? '✅' : '❌'}`);

        console.log('\n🤖 Generating shortDescription with AI...');
        
        // Test the shortDescription generation
        const shortDescription = await ExtractService.generateShortDescription(
            'Slack',
            'Slack Technologies',
            'A powerful communication platform that brings teams together with messaging, file sharing, and collaboration tools.',
            mockScrapedData
        );

        console.log('\n✅ Generated Short Description:');
        console.log(`   "${shortDescription}"`);
        console.log(`   📏 Length: ${shortDescription.length} characters`);
        console.log(`   📝 Type: AI-generated marketing copy`);

        console.log('\n🎯 How it works:');
        console.log('1. System extracts data from multiple URLs');
        console.log('2. Checks if shortDescription is missing or null');
        console.log('3. Uses AI to analyze:');
        console.log('   - Product name and company');
        console.log('   - Full description');
        console.log('   - Pricing information');
        console.log('   - About page content');
        console.log('   - Features list');
        console.log('4. Generates compelling short description (max 300 chars)');
        console.log('5. Ensures it\'s marketing-focused and action-oriented');

        console.log('\n✅ Benefits:');
        console.log('   - Always have a shortDescription (never null)');
        console.log('   - AI creates compelling marketing copy');
        console.log('   - Uses actual scraped data for relevance');
        console.log('   - Fallback descriptions if AI fails');
        console.log('   - Metadata tracks if it was generated');

    } catch (error) {
        console.error('❌ Demo failed:', error.message);
    }
}

// Run the demo
if (require.main === module) {
    demonstrateShortDescriptionGeneration();
}

module.exports = { demonstrateShortDescriptionGeneration };
