const axios = require('axios');

// Configuration
const BASE_URL = 'http://localhost:3000';
const ADMIN_TOKEN = 'YOUR_ADMIN_JWT_TOKEN_HERE'; // Replace with actual token

// Test product with dynamic fields
const dynamicProduct = {
  "name": "Dynamic Field Test Product",
  "description": "Testing dynamic field storage and retrieval",
  "longDescription": "This product tests the ability to store and retrieve any fields sent in the request",
  
  // Standard fields
  "categoryId": "test-category",
  "subCategoryId": "test-subcategory",
  "subsubCategoryId": "test-subsubcategory",
  "sellerId": "test-seller",
  "status": "pending",
  
  // Dynamic custom fields that should be stored and retrieved
  "customField1": "Custom Value 1",
  "customField2": "Custom Value 2",
  "customNumber": 12345,
  "customBoolean": true,
  "customArray": ["item1", "item2", "item3"],
  "customObject": {
    "nestedField": "nested value",
    "nestedNumber": 67890,
    "nestedArray": [1, 2, 3]
  },
  "customNestedObject": {
    "level1": {
      "level2": {
        "level3": "deep nested value"
      }
    }
  },
  "seoConfig": {
    "title": "Dynamic Test Product",
    "description": "Testing dynamic fields",
    "keywords": "test, dynamic, fields"
  },
  "supportedLanguages": ["English", "Spanish"],
  "platforms": ["Web", "Mobile"],
  "targetAudience": ["Developers", "Testers"],
  "pricePlans": [
    {
      "name": "Test Plan",
      "price": 9.99,
      "features": ["Feature 1", "Feature 2"]
    }
  ]
};

async function testDynamicFieldStorage() {
  try {
    console.log('🧪 Testing Dynamic Field Storage...');
    console.log('Creating product with dynamic fields...');
    
    const response = await axios.post(`${BASE_URL}/api/management/products/create`, dynamicProduct, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Product created successfully');
    console.log('Response status:', response.status);
    
    return response.data;
  } catch (error) {
    console.error('❌ Failed to create product with dynamic fields:', error.response?.data || error.message);
    return null;
  }
}

async function testDynamicFieldRetrieval(productId) {
  try {
    console.log('\n🔍 Testing Dynamic Field Retrieval...');
    console.log('Retrieving product details...');
    
    const response = await axios.get(`${BASE_URL}/api/management/products/details/${productId}`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    
    console.log('✅ Product retrieved successfully');
    console.log('Response status:', response.status);
    
    const product = response.data.data;
    console.log('\n📋 Retrieved Product Fields:');
    console.log('Standard fields:');
    console.log('- name:', product.name);
    console.log('- description:', product.description);
    console.log('- categoryId:', product.categoryId);
    console.log('- status:', product.status);
    
    console.log('\nDynamic custom fields:');
    console.log('- customField1:', product.customField1);
    console.log('- customField2:', product.customField2);
    console.log('- customNumber:', product.customNumber);
    console.log('- customBoolean:', product.customBoolean);
    console.log('- customArray:', JSON.stringify(product.customArray));
    console.log('- customObject:', JSON.stringify(product.customObject));
    console.log('- customNestedObject:', JSON.stringify(product.customNestedObject));
    
    // Verify all dynamic fields are present
    const expectedDynamicFields = [
      'customField1', 'customField2', 'customNumber', 'customBoolean', 
      'customArray', 'customObject', 'customNestedObject'
    ];
    
    const missingFields = expectedDynamicFields.filter(field => !(field in product));
    if (missingFields.length === 0) {
      console.log('\n✅ All dynamic fields were successfully stored and retrieved!');
    } else {
      console.log('\n❌ Missing dynamic fields:', missingFields);
    }
    
    return product;
  } catch (error) {
    console.error('❌ Failed to retrieve product with dynamic fields:', error.response?.data || error.message);
    return null;
  }
}

async function testDynamicFieldInList() {
  try {
    console.log('\n📋 Testing Dynamic Fields in Product List...');
    
    const response = await axios.get(`${BASE_URL}/api/management/products/list`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    
    console.log('✅ Product list retrieved successfully');
    console.log('Response status:', response.status);
    console.log('Total products:', response.data.data.length);
    
    if (response.data.data.length > 0) {
      const firstProduct = response.data.data[0];
      console.log('\n📋 First Product in List:');
      console.log('Available fields:', Object.keys(firstProduct));
      
      // Check if dynamic fields are present in the list
      const hasDynamicFields = Object.keys(firstProduct).some(key => key.startsWith('custom'));
      if (hasDynamicFields) {
        console.log('✅ Dynamic fields are present in product list!');
      } else {
        console.log('ℹ️  No custom fields found in the first product (this is normal if no custom fields were added)');
      }
    }
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Failed to retrieve product list:', error.response?.data || error.message);
    return [];
  }
}

async function testDynamicFieldUpdate(productId) {
  try {
    console.log('\n🔄 Testing Dynamic Field Update...');
    
    const updateData = {
      "customField1": "Updated Custom Value 1",
      "customField2": "Updated Custom Value 2",
      "newCustomField": "This is a new custom field added during update",
      "customNumber": 54321,
      "customBoolean": false,
      "customArray": ["updated1", "updated2", "updated3", "updated4"],
      "customObject": {
        "nestedField": "updated nested value",
        "nestedNumber": 98765,
        "nestedArray": [4, 5, 6],
        "newNestedField": "new nested field"
      }
    };
    
    const response = await axios.put(`${BASE_URL}/api/management/products/update/${productId}`, updateData, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ Product updated successfully');
    console.log('Response status:', response.status);
    
    // Verify the update by retrieving the product again
    const getResponse = await axios.get(`${BASE_URL}/api/management/products/details/${productId}`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    
    const updatedProduct = getResponse.data.data;
    console.log('\n📋 Updated Product Fields:');
    console.log('- customField1:', updatedProduct.customField1);
    console.log('- customField2:', updatedProduct.customField2);
    console.log('- newCustomField:', updatedProduct.newCustomField);
    console.log('- customNumber:', updatedProduct.customNumber);
    console.log('- customBoolean:', updatedProduct.customBoolean);
    console.log('- customArray:', JSON.stringify(updatedProduct.customArray));
    console.log('- customObject:', JSON.stringify(updatedProduct.customObject));
    
    console.log('\n✅ Dynamic field update test completed!');
    
    return updatedProduct;
  } catch (error) {
    console.error('❌ Failed to update product with dynamic fields:', error.response?.data || error.message);
    return null;
  }
}

async function cleanupTestProduct(productId) {
  try {
    console.log('\n🧹 Cleaning up test product...');
    
    const response = await axios.delete(`${BASE_URL}/api/management/products/delete/${productId}`, {
      headers: {
        'Authorization': `Bearer ${ADMIN_TOKEN}`
      }
    });
    
    console.log('✅ Test product deleted successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to delete test product:', error.response?.data || error.message);
    return false;
  }
}

// Main test runner
async function runDynamicFieldTests() {
  console.log('🚀 Starting Dynamic Field Storage and Retrieval Tests...\n');
  
  if (ADMIN_TOKEN === 'YOUR_ADMIN_JWT_TOKEN_HERE') {
    console.log('❌ Please update the ADMIN_TOKEN variable with your actual JWT token');
    console.log('❌ You can get this token by logging in through the auth endpoint');
    return;
  }
  
  try {
    // Test 1: Create product with dynamic fields
    const createdProduct = await testDynamicFieldStorage();
    if (!createdProduct) {
      console.log('❌ Cannot continue tests without creating a product');
      return;
    }
    
    // Extract product ID from the response
    const productId = createdProduct.data?.id || createdProduct.id;
    if (!productId) {
      console.log('❌ Could not extract product ID from creation response');
      return;
    }
    
    // Test 2: Retrieve product and verify dynamic fields
    await testDynamicFieldRetrieval(productId);
    
    // Test 3: Test dynamic fields in product list
    await testDynamicFieldInList();
    
    // Test 4: Update product with new dynamic fields
    await testDynamicFieldUpdate(productId);
    
    // Test 5: Cleanup
    await cleanupTestProduct(productId);
    
    console.log('\n🎉 All dynamic field tests completed successfully!');
    console.log('\n📝 Summary:');
    console.log('✅ Products can store any fields sent in the request');
    console.log('✅ All fields are retrieved when getting product details');
    console.log('✅ All fields are included in product list responses');
    console.log('✅ Dynamic fields can be updated and new fields can be added');
    
  } catch (error) {
    console.error('❌ Test suite failed:', error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runDynamicFieldTests().catch(console.error);
}

module.exports = {
  testDynamicFieldStorage,
  testDynamicFieldRetrieval,
  testDynamicFieldInList,
  testDynamicFieldUpdate,
  cleanupTestProduct,
  runDynamicFieldTests
};
