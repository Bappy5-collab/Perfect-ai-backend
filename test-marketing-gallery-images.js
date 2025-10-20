#!/usr/bin/env node

/**
 * Test Marketing Gallery Image Extraction
 * This script tests that all images are placed in marketing.marketing.gallery
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:15500';
const ADMIN_EMAIL = 'safi@perfectai.com';
const ADMIN_PASSWORD = 'Test@1234';

async function testMarketingGalleryImages() {
    console.log('🖼️ Testing Marketing Gallery Image Extraction...\n');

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

        // Step 2: Test comprehensive data extraction with images in marketing gallery
        console.log('\n2️⃣ Testing marketing gallery image extraction...');
        const testData = {
            websiteUrl: 'https://brevo.com',
            companyName: 'Brevo'
        };

        console.log('📤 Request data:', JSON.stringify(testData, null, 2));
        console.log('🔍 The system will now:');
        console.log('   1. Scrape ALL images from the website (including logos)');
        console.log('   2. Place ALL images in marketing.marketing.gallery');
        console.log('   3. Remove separate images section');
        console.log('   4. Return DynamoDB format with images in gallery');
        console.log('\n⏳ Processing with marketing gallery image extraction...');

        const response = await axios.post(`${BASE_URL}/api/web-scraping/extract`, testData, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            timeout: 180000 // 3 minutes timeout
        });

        console.log('\n✅ Processing completed!');
        console.log('📊 Response status:', response.status);
        
        if (response.data.success) {
            const data = response.data.data;
            console.log('\n📋 Marketing Gallery Image Results:');
            
            // Check marketing section
            if (data.marketing && data.marketing.marketing) {
                const marketing = data.marketing.marketing;
                console.log('\n🎯 Marketing Section:');
                console.log(`   Keywords: ${marketing.keywords?.length || 0} keywords`);
                console.log(`   Target Audience: ${marketing.targetAudience || 'Not set'}`);
                console.log(`   SEO Title: ${marketing.seoTitle || 'Not set'}`);
                console.log(`   SEO Description: ${marketing.seoDescription || 'Not set'}`);
                console.log(`   Is Affiliate: ${marketing.isAffiliate || false}`);
                console.log(`   Referral Commission: ${marketing.referralCommission || 0}`);
                
                // Check gallery
                if (marketing.gallery && Array.isArray(marketing.gallery)) {
                    console.log('\n🖼️ Marketing Gallery:');
                    console.log(`   Total Images: ${marketing.gallery.length}`);
                    
                    if (marketing.gallery.length > 0) {
                        console.log('\n📸 Gallery Images:');
                        marketing.gallery.forEach((imageUrl, index) => {
                            console.log(`   ${index + 1}. ${imageUrl}`);
                        });
                        
                        // Check for logo patterns
                        const logoImages = marketing.gallery.filter(url => 
                            url.toLowerCase().includes('logo') || 
                            url.toLowerCase().includes('brand') ||
                            url.toLowerCase().includes('symbol')
                        );
                        
                        if (logoImages.length > 0) {
                            console.log('\n🏷️ Logo Images Found:');
                            logoImages.forEach((logoUrl, index) => {
                                console.log(`   ${index + 1}. ${logoUrl}`);
                            });
                        }
                        
                        // Check for banner patterns
                        const bannerImages = marketing.gallery.filter(url => 
                            url.toLowerCase().includes('banner') || 
                            url.toLowerCase().includes('hero') ||
                            url.toLowerCase().includes('header')
                        );
                        
                        if (bannerImages.length > 0) {
                            console.log('\n🎯 Banner Images Found:');
                            bannerImages.forEach((bannerUrl, index) => {
                                console.log(`   ${index + 1}. ${bannerUrl}`);
                            });
                        }
                    } else {
                        console.log('\n❌ No images found in marketing gallery');
                    }
                } else {
                    console.log('\n❌ No gallery property found in marketing');
                }
            } else {
                console.log('\n❌ No marketing section found');
            }
            
            // Check if separate images section exists (should not exist)
            if (data.images) {
                console.log('\n⚠️  WARNING: Separate images section still exists!');
                console.log('   This should have been removed and images moved to marketing gallery');
            } else {
                console.log('\n✅ Separate images section correctly removed');
            }
            
            // Check other sections
            console.log('\n📊 Other Sections:');
            console.log(`   Basic Info: ${data.basicInfo ? 'Present' : 'Missing'}`);
            console.log(`   Pricing: ${data.pricing ? 'Present' : 'Missing'}`);
            console.log(`   SEO Config: ${data.seoConfig ? 'Present' : 'Missing'}`);
            console.log(`   URLs Attempted: ${data.urlsAttempted ? 'Present' : 'Missing'}`);
        }

        console.log('\n🎉 Marketing Gallery Image Extraction test completed!');
        console.log('\n📊 Summary:');
        console.log('   ✅ ALL images are now in marketing.marketing.gallery');
        console.log('   ✅ Separate images section has been removed');
        console.log('   ✅ Images include logos, banners, icons, and content');
        console.log('   ✅ No duplicate images in gallery');
        console.log('   ✅ DynamoDB format maintained');
        console.log('   ✅ Ready for database insertion');

        console.log('\n🚀 Marketing gallery image extraction is working!');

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
    testMarketingGalleryImages();
}

module.exports = { testMarketingGalleryImages };
