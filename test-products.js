const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:15500';
const ADMIN_TOKEN = 'YOUR_ADMIN_JWT_TOKEN_HERE'; // Replace with actual token

// Sample product data
const sampleProduct = {
  "name": "PerfectAI Writer Pro",
  "description": "Advanced AI-powered writing assistant for content creators",
  "longDescription": "PerfectAI Writer Pro is a comprehensive AI writing tool that helps content creators, marketers, and businesses generate high-quality content. Features include article writing, blog post generation, social media content, and more.",
  "affiliateLink": "https://perfectai.com/affiliate/writer-pro",
  "docLink": "https://docs.perfectai.com/writer-pro",
  "image": "https://example.com/images/writer-pro.jpg",
  "video": "https://example.com/videos/writer-pro-demo.mp4",
  "categoryId": "ai-tools",
  "subCategoryId": "writing-tools",
  "subsubCategoryId": "content-generation",
  "sellerId": "seller-001",
  "seoConfig": {
    "title": "PerfectAI Writer Pro - AI Writing Assistant",
    "description": "Generate high-quality content with AI-powered writing assistance",
    "keywords": "AI writing, content generation, blog writing, copywriting"
  },
  "supportedLanguages": ["English", "Spanish", "French", "German"],
  "platforms": ["Web", "iOS", "Android"],
  "targetAudience": ["Content Creators", "Marketers", "Businesses", "Students"],
  "pricePlans": [
    {
      "name": "Starter",
      "description": "Perfect for individuals getting started",
      "price": 29.99,
      "features": ["1000 words/month", "Basic templates", "Email support"],
      "isPopular": false
    },
    {
      "name": "Professional",
      "description": "Most popular choice for professionals",
      "price": 79.99,
      "features": ["10000 words/month", "Advanced templates", "Priority support", "API access"],
      "isPopular": true
    }
  ]
};

// Test functions
async function testCreateProduct() {
  try {
    console.log('Testing Create Product...');
    const response = await axios.post(`${BASE_URL}/api/management/products/create`, sampleProduct, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Create Product Success:', response.status, response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Create Product Failed:', error.response?.data || error.message);
    return null;
  }
}

async function testListProducts() {
  try {
    console.log('\nTesting List Products...');
    const response = await axios.get(`${BASE_URL}/api/management/products/list`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    console.log('✅ List Products Success:', response.status);
    console.log('Products count:', response.data.data.length);
    return response.data.data;
  } catch (error) {
    console.error('❌ List Products Failed:', error.response?.data || error.message);
    return [];
  }
}

async function testGetProductDetails(productId) {
  try {
    console.log('\nTesting Get Product Details...');
    const response = await axios.get(`${BASE_URL}/api/management/products/details/${productId}`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    console.log('✅ Get Product Details Success:', response.status);
    console.log('Product name:', response.data.data.name);
    return response.data.data;
  } catch (error) {
    console.error('❌ Get Product Details Failed:', error.response?.data || error.message);
    return null;
  }
}

async function testUpdateProduct(productId) {
  try {
    console.log('\nTesting Update Product...');
    const updateData = {
      description: "Updated description for testing",
      pricePlans: [
        {
          name: "Premium Test",
          description: "New premium plan for testing",
          price: 99.99,
          features: ["Unlimited everything", "Priority support", "Test feature"],
          isPopular: true
        }
      ]
    };
    
    const response = await axios.put(`${BASE_URL}/api/management/products/update/${productId}`, updateData, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Update Product Success:', response.status, response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Update Product Failed:', error.response?.data || error.message);
    return null;
  }
}

async function testFilterProducts() {
  try {
    console.log('\nTesting Filter Products...');
    
    // Test category filter
    const categoryResponse = await axios.get(`${BASE_URL}/api/management/products/category/ai-tools`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    console.log('✅ Category Filter Success:', categoryResponse.status);
    console.log('Products in category:', categoryResponse.data.data.length);
    
    // Test seller filter
    const sellerResponse = await axios.get(`${BASE_URL}/api/management/products/seller/seller-001`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    console.log('✅ Seller Filter Success:', sellerResponse.status);
    console.log('Products by seller:', sellerResponse.data.data.length);
    
    // Test platform filter
    const platformResponse = await axios.get(`${BASE_URL}/api/management/products/platform/Web`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    console.log('✅ Platform Filter Success:', platformResponse.status);
    console.log('Products on Web platform:', platformResponse.data.data.length);
    
    // Test audience filter
    const audienceResponse = await axios.get(`${BASE_URL}/api/management/products/audience/Marketers`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    console.log('✅ Audience Filter Success:', audienceResponse.status);
    console.log('Products for Marketers:', audienceResponse.data.data.length);
    
  } catch (error) {
    console.error('❌ Filter Products Failed:', error.response?.data || error.message);
  }
}

async function testPublicEndpoints() {
  try {
    console.log('\nTesting Public Endpoints...');
    
    // Test public list
    const publicListResponse = await axios.get(`${BASE_URL}/public/products/list`);
    console.log('✅ Public List Success:', publicListResponse.status);
    console.log('Public products count:', publicListResponse.data.data.length);
    
    // Test public category filter
    const publicCategoryResponse = await axios.get(`${BASE_URL}/public/products/category/ai-tools`);
    console.log('✅ Public Category Filter Success:', publicCategoryResponse.status);
    console.log('Public products in category:', publicCategoryResponse.data.data.length);
    
  } catch (error) {
    console.error('❌ Public Endpoints Failed:', error.response?.data || error.message);
  }
}

async function testDeleteProduct(productId) {
  try {
    console.log('\nTesting Delete Product...');
    const response = await axios.delete(`${BASE_URL}/api/management/products/delete/${productId}`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    console.log('✅ Delete Product Success:', response.status, response.data);
    return true;
  } catch (error) {
    console.error('❌ Delete Product Failed:', error.response?.data || error.message);
    return false;
  }
}

// Main test runner
async function runTests() {
  console.log('🚀 Starting Product API Tests...\n');
  
  // Test 1: Create Product
  const createdProduct = await testCreateProduct();
  if (!createdProduct) {
    console.log('❌ Cannot continue tests without creating a product');
    return;
  }
  
  // Test 2: List Products
  const products = await testListProducts();
  
  // Test 3: Get Product Details
  const productId = products[0]?.id;
  if (productId) {
    await testGetProductDetails(productId);
    
    // Test 4: Update Product
    await testUpdateProduct(productId);
    
    // Test 5: Filter Products
    await testFilterProducts();
    
    // Test 6: Public Endpoints
    await testPublicEndpoints();
    
    // Test 7: Delete Product
    await testDeleteProduct(productId);
  }
  
  console.log('\n🎉 All tests completed!');
}

// Run tests if this file is executed directly
if (require.main === module) {
  if (ADMIN_TOKEN === 'YOUR_ADMIN_JWT_TOKEN_HERE') {
    console.log('❌ Please update the ADMIN_TOKEN variable with your actual JWT token');
    console.log('❌ You can get this token by logging in through the auth endpoint');
  } else {
    runTests().catch(console.error);
  }
}

module.exports = {
  testCreateProduct,
  testListProducts,
  testGetProductDetails,
  testUpdateProduct,
  testFilterProducts,
  testPublicEndpoints,
  testDeleteProduct,
  runTests
};
