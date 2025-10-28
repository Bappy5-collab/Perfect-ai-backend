#!/usr/bin/env node

/**
 * Comprehensive API Test Runner
 * Tests all APIs in the Perfect AI Admin API project
 */

const axios = require('axios');

// Try to load chalk, fallback to simple console if not available
let chalk;
try {
	chalk = require('chalk');
} catch (error) {
	// Fallback chalk implementation that supports method chaining
	chalk = {
		blue: (text) => ({ bold: (t) => t, gray: (t) => t }),
		bold: (text) => text,
		yellow: (text) => ({ bold: (t) => t, gray: (t) => t }),
		green: (text) => ({ bold: (t) => t, gray: (t) => t }),
		red: (text) => ({ bold: (t) => t, gray: (t) => t }),
		gray: (text) => text
	};
}
// test
// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:15500';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@test.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';

class ComprehensiveTestRunner {
	constructor() {
		this.results = [];
		this.errors = [];
		this.adminToken = null;
		this.testData = {
			adminId: null,
			productId: null,
			categoryId: null,
			articleId: null,
			academyId: null
		};
	}

	async runAllTests() {
		console.log(chalk.blue.bold('🚀 Starting Comprehensive API Tests\n'));

		try {
			// Phase 1: Server Health Check
			await this.testServerHealth();

			// Phase 2: Authentication Tests
			await this.testAuthentication();

			// Phase 3: Admin Management Tests
			await this.testAdminManagement();

			// Phase 4: Category Management Tests
			await this.testCategoryManagement();

			// Phase 5: Product Management Tests
			await this.testProductManagement();

			// Phase 6: Article Management Tests
			await this.testArticleManagement();

			// Phase 7: Academy Management Tests
			await this.testAcademyManagement();

			// Phase 8: Manage Filter Tests
			await this.testManageFilters();

			// Phase 9: Public API Tests
			await this.testPublicAPIs();

			// Phase 10: AI Integration Tests (if configured)
			await this.testAIIntegration();

			// Phase 11: Cleanup
			await this.cleanupTestData();

			// Print results
			this.printResults();

		} catch (error) {
			console.error(chalk.red.bold('❌ Test suite failed:'), error.message);
			process.exit(1);
		}
	}

	async testServerHealth() {
		console.log(chalk.yellow('📡 Testing server health...'));
		
		try {
			const response = await axios.get(`${BASE_URL}/`);
			if (response.status === 200) {
				console.log(chalk.green('✅ Server is running'));
				this.results.push({ test: 'Server Health', status: 'PASS' });
			} else {
				throw new Error(`Server returned status ${response.status}`);
			}
		} catch (error) {
			console.log(chalk.red('❌ Server is not running or not accessible'));
			this.errors.push({ test: 'Server Health', error: error.message });
			throw error;
		}
	}

	async testAuthentication() {
		console.log(chalk.yellow('🔐 Testing authentication...'));

		try {
			// Test admin login
			const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
				email: ADMIN_EMAIL,
				password: ADMIN_PASSWORD
			});

			if (loginResponse.status === 200 && loginResponse.data.success) {
				this.adminToken = loginResponse.data.token;
				console.log(chalk.green('✅ Admin login successful'));
				this.results.push({ test: 'Admin Login', status: 'PASS' });
			} else {
				throw new Error('Login failed');
			}

			// Test token validation
			const profileResponse = await axios.get(`${BASE_URL}/api/management/admins/profile/me`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (profileResponse.status === 200 && profileResponse.data.success) {
				console.log(chalk.green('✅ Token validation successful'));
				this.results.push({ test: 'Token Validation', status: 'PASS' });
			} else {
				throw new Error('Token validation failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Authentication failed'));
			this.errors.push({ test: 'Authentication', error: error.response?.data?.message || error.message });
		}
	}

	async testAdminManagement() {
		console.log(chalk.yellow('👥 Testing admin management...'));

		try {
			// Test create admin
			const createResponse = await axios.post(`${BASE_URL}/api/management/admins/create`, {
				email: 'test-admin@example.com',
				password: 'password123',
				name: 'Test Admin',
				role: 'admin'
			}, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (createResponse.status === 201 && createResponse.data.success) {
				this.testData.adminId = createResponse.data.data.admin.id;
				console.log(chalk.green('✅ Admin creation successful'));
				this.results.push({ test: 'Create Admin', status: 'PASS' });
			} else {
				throw new Error('Admin creation failed');
			}

			// Test list admins
			const listResponse = await axios.get(`${BASE_URL}/api/management/admins/list`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (listResponse.status === 200 && listResponse.data.success) {
				console.log(chalk.green('✅ Admin listing successful'));
				this.results.push({ test: 'List Admins', status: 'PASS' });
			} else {
				throw new Error('Admin listing failed');
			}

			// Test update admin
			const updateResponse = await axios.put(`${BASE_URL}/api/management/admins/${this.testData.adminId}`, {
				name: 'Updated Test Admin'
			}, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (updateResponse.status === 200 && updateResponse.data.success) {
				console.log(chalk.green('✅ Admin update successful'));
				this.results.push({ test: 'Update Admin', status: 'PASS' });
			} else {
				throw new Error('Admin update failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Admin management failed'));
			this.errors.push({ test: 'Admin Management', error: error.response?.data?.message || error.message });
		}
	}

	async testCategoryManagement() {
		console.log(chalk.yellow('📂 Testing category management...'));

		try {
			// Test create category
			const createResponse = await axios.post(`${BASE_URL}/api/management/categories/create`, {
				name: 'Test Category',
				description: 'Test category description',
				slug: 'test-category'
			}, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (createResponse.status === 201 && createResponse.data.success) {
				this.testData.categoryId = createResponse.data.data.category.id;
				console.log(chalk.green('✅ Category creation successful'));
				this.results.push({ test: 'Create Category', status: 'PASS' });
			} else {
				throw new Error('Category creation failed');
			}

			// Test list categories
			const listResponse = await axios.get(`${BASE_URL}/api/management/categories/list`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (listResponse.status === 200 && listResponse.data.success) {
				console.log(chalk.green('✅ Category listing successful'));
				this.results.push({ test: 'List Categories', status: 'PASS' });
			} else {
				throw new Error('Category listing failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Category management failed'));
			this.errors.push({ test: 'Category Management', error: error.response?.data?.message || error.message });
		}
	}

	async testProductManagement() {
		console.log(chalk.yellow('📦 Testing product management...'));

		try {
			// Test create product
			const createResponse = await axios.post(`${BASE_URL}/api/management/products/create`, {
				name: 'Test Product',
				description: 'Test product description',
				categoryId: this.testData.categoryId || 'test-category',
				sellerId: 'test-seller',
				pricePlans: [{
					name: 'Basic',
					price: 29.99,
					features: ['Feature 1', 'Feature 2']
				}]
			}, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (createResponse.status === 201 && createResponse.data.success) {
				this.testData.productId = createResponse.data.data.product.id;
				console.log(chalk.green('✅ Product creation successful'));
				this.results.push({ test: 'Create Product', status: 'PASS' });
			} else {
				throw new Error('Product creation failed');
			}

			// Test list products
			const listResponse = await axios.get(`${BASE_URL}/api/management/products/list`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (listResponse.status === 200 && listResponse.data.success) {
				console.log(chalk.green('✅ Product listing successful'));
				this.results.push({ test: 'List Products', status: 'PASS' });
			} else {
				throw new Error('Product listing failed');
			}

			// Test product filters
			const filterResponse = await axios.get(`${BASE_URL}/api/management/products/category/test-category`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (filterResponse.status === 200 && filterResponse.data.success) {
				console.log(chalk.green('✅ Product filtering successful'));
				this.results.push({ test: 'Product Filtering', status: 'PASS' });
			} else {
				throw new Error('Product filtering failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Product management failed'));
			this.errors.push({ test: 'Product Management', error: error.response?.data?.message || error.message });
		}
	}

	async testArticleManagement() {
		console.log(chalk.yellow('📰 Testing article management...'));

		try {
			// Test create article
			const createResponse = await axios.post(`${BASE_URL}/api/management/articles/create`, {
				title: 'Test Article',
				content: 'Test article content',
				excerpt: 'Test article excerpt',
				status: 'published'
			}, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (createResponse.status === 201 && createResponse.data.success) {
				this.testData.articleId = createResponse.data.data.article.id;
				console.log(chalk.green('✅ Article creation successful'));
				this.results.push({ test: 'Create Article', status: 'PASS' });
			} else {
				throw new Error('Article creation failed');
			}

			// Test list articles
			const listResponse = await axios.get(`${BASE_URL}/api/management/articles/list`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (listResponse.status === 200 && listResponse.data.success) {
				console.log(chalk.green('✅ Article listing successful'));
				this.results.push({ test: 'List Articles', status: 'PASS' });
			} else {
				throw new Error('Article listing failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Article management failed'));
			this.errors.push({ test: 'Article Management', error: error.response?.data?.message || error.message });
		}
	}

	async testAcademyManagement() {
		console.log(chalk.yellow('🎓 Testing academy management...'));

		try {
			// Test create academy item
			const createResponse = await axios.post(`${BASE_URL}/api/management/academy/create`, {
				title: 'Test Academy Item',
				content: 'Test academy content',
				type: 'course',
				status: 'published'
			}, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (createResponse.status === 201 && createResponse.data.success) {
				this.testData.academyId = createResponse.data.data.academy.id;
				console.log(chalk.green('✅ Academy item creation successful'));
				this.results.push({ test: 'Create Academy Item', status: 'PASS' });
			} else {
				throw new Error('Academy item creation failed');
			}

			// Test list academy items
			const listResponse = await axios.get(`${BASE_URL}/api/management/academy/list`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (listResponse.status === 200 && listResponse.data.success) {
				console.log(chalk.green('✅ Academy item listing successful'));
				this.results.push({ test: 'List Academy Items', status: 'PASS' });
			} else {
				throw new Error('Academy item listing failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Academy management failed'));
			this.errors.push({ test: 'Academy Management', error: error.response?.data?.message || error.message });
		}
	}

	async testManageFilters() {
		console.log(chalk.yellow('🔧 Testing manage filters...'));

		try {
			// Test get filters
			const getResponse = await axios.get(`${BASE_URL}/api/manage-filter/filters`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (getResponse.status === 200 && getResponse.data.success) {
				console.log(chalk.green('✅ Get filters successful'));
				this.results.push({ test: 'Get Filters', status: 'PASS' });
			} else {
				throw new Error('Get filters failed');
			}

			// Test public filters
			const publicResponse = await axios.get(`${BASE_URL}/public/filters`);

			if (publicResponse.status === 200 && publicResponse.data.success) {
				console.log(chalk.green('✅ Public filters successful'));
				this.results.push({ test: 'Public Filters', status: 'PASS' });
			} else {
				throw new Error('Public filters failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Manage filters failed'));
			this.errors.push({ test: 'Manage Filters', error: error.response?.data?.message || error.message });
		}
	}

	async testPublicAPIs() {
		console.log(chalk.yellow('🌐 Testing public APIs...'));

		try {
			// Test public products
			const productsResponse = await axios.get(`${BASE_URL}/public/products/list`);

			if (productsResponse.status === 200 && productsResponse.data.success) {
				console.log(chalk.green('✅ Public products successful'));
				this.results.push({ test: 'Public Products', status: 'PASS' });
			} else {
				throw new Error('Public products failed');
			}

			// Test public categories
			const categoriesResponse = await axios.get(`${BASE_URL}/public/categories/list`);

			if (categoriesResponse.status === 200 && categoriesResponse.data.success) {
				console.log(chalk.green('✅ Public categories successful'));
				this.results.push({ test: 'Public Categories', status: 'PASS' });
			} else {
				throw new Error('Public categories failed');
			}

		} catch (error) {
			console.log(chalk.red('❌ Public APIs failed'));
			this.errors.push({ test: 'Public APIs', error: error.response?.data?.message || error.message });
		}
	}

	async testAIIntegration() {
		console.log(chalk.yellow('🤖 Testing AI integration...'));

		try {
			// Test taxonomy endpoint
			const taxonomyResponse = await axios.get(`${BASE_URL}/api/taxonomy`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` }
			});

			if (taxonomyResponse.status === 200 && taxonomyResponse.data.success) {
				console.log(chalk.green('✅ Taxonomy endpoint successful'));
				this.results.push({ test: 'Taxonomy API', status: 'PASS' });
			} else {
				throw new Error('Taxonomy endpoint failed');
			}

			// Test AI product submission (if OpenAI is configured)
			if (process.env.OPENAI_API_KEY) {
				const aiResponse = await axios.post(`${BASE_URL}/api/ai-products/submit`, {
					companyName: 'Test Company',
					websiteUrl: 'https://test.com'
				}, {
					headers: { 'Authorization': `Bearer ${this.adminToken}` }
				});

				if (aiResponse.status === 201 && aiResponse.data.success) {
					console.log(chalk.green('✅ AI product submission successful'));
					this.results.push({ test: 'AI Product Submission', status: 'PASS' });
				} else {
					throw new Error('AI product submission failed');
				}
			} else {
				console.log(chalk.yellow('⚠️  OpenAI API key not configured, skipping AI tests'));
				this.results.push({ test: 'AI Integration', status: 'SKIPPED' });
			}

		} catch (error) {
			console.log(chalk.red('❌ AI integration failed'));
			this.errors.push({ test: 'AI Integration', error: error.response?.data?.message || error.message });
		}
	}

	async cleanupTestData() {
		console.log(chalk.yellow('🧹 Cleaning up test data...'));

		try {
			// Delete test admin
			if (this.testData.adminId) {
				await axios.delete(`${BASE_URL}/api/management/admins/${this.testData.adminId}`, {
					headers: { 'Authorization': `Bearer ${this.adminToken}` }
				});
			}

			// Delete test product
			if (this.testData.productId) {
				await axios.delete(`${BASE_URL}/api/management/products/delete/${this.testData.productId}`, {
					headers: { 'Authorization': `Bearer ${this.adminToken}` }
				});
			}

			// Delete test category
			if (this.testData.categoryId) {
				await axios.delete(`${BASE_URL}/api/management/categories/delete/${this.testData.categoryId}`, {
					headers: { 'Authorization': `Bearer ${this.adminToken}` }
				});
			}

			// Delete test article
			if (this.testData.articleId) {
				await axios.delete(`${BASE_URL}/api/management/articles/delete/${this.testData.articleId}`, {
					headers: { 'Authorization': `Bearer ${this.adminToken}` }
				});
			}

			// Delete test academy item
			if (this.testData.academyId) {
				await axios.delete(`${BASE_URL}/api/management/academy/delete/${this.testData.academyId}`, {
					headers: { 'Authorization': `Bearer ${this.adminToken}` }
				});
			}

			console.log(chalk.green('✅ Cleanup completed'));

		} catch (error) {
			console.log(chalk.yellow('⚠️  Cleanup failed (this is usually not critical)'));
		}
	}

	printResults() {
		console.log(chalk.blue.bold('\n📋 Test Results Summary\n'));

		// Print passed tests
		if (this.results.length > 0) {
			console.log(chalk.green.bold('✅ Passed Tests:'));
			this.results.forEach(result => {
				const status = result.status === 'SKIPPED' ? chalk.yellow('SKIPPED') : chalk.green('PASS');
				console.log(chalk.green(`   ✓ ${result.test} - ${status}`));
			});
		}

		// Print failed tests
		if (this.errors.length > 0) {
			console.log(chalk.red.bold('\n❌ Failed Tests:'));
			this.errors.forEach(error => {
				console.log(chalk.red(`   ✗ ${error.test}: ${error.error}`));
			});
		}

		// Print summary
		const totalTests = this.results.length + this.errors.length;
		const passedTests = this.results.filter(r => r.status === 'PASS').length;
		const skippedTests = this.results.filter(r => r.status === 'SKIPPED').length;
		const failedTests = this.errors.length;

		console.log(chalk.blue.bold('\n📊 Summary:'));
		console.log(chalk.gray(`   Total Tests: ${totalTests}`));
		console.log(chalk.green(`   Passed: ${passedTests}`));
		console.log(chalk.yellow(`   Skipped: ${skippedTests}`));
		console.log(chalk.red(`   Failed: ${failedTests}`));
		console.log(chalk.gray(`   Success Rate: ${((passedTests / (totalTests - skippedTests)) * 100).toFixed(1)}%`));

		if (failedTests === 0) {
			console.log(chalk.green.bold('\n🎉 All tests passed! Your API is working correctly.'));
		} else {
			console.log(chalk.yellow.bold('\n⚠️  Some tests failed. Please check the errors above.'));
		}
	}
}

// Run tests if this file is executed directly
if (require.main === module) {
	const testRunner = new ComprehensiveTestRunner();
	testRunner.runAllTests().catch(error => {
		console.error(chalk.red.bold('💥 Test runner crashed:'), error.message);
		process.exit(1);
	});
}

module.exports = ComprehensiveTestRunner;
