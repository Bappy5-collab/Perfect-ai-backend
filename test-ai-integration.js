#!/usr/bin/env node

/**
 * AI Integration Test Script
 * Tests the complete AI product submission pipeline
 */

const axios = require('axios');
const chalk = require('chalk');

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:15500';
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || '';

// Test data
const testProducts = [
	{
		companyName: 'OpenAI',
		websiteUrl: 'https://openai.com'
	},
	{
		companyName: 'Stripe',
		websiteUrl: 'https://stripe.com'
	},
	{
		companyName: 'Notion',
		websiteUrl: 'https://notion.so'
	}
];

class AITestRunner {
	constructor() {
		this.results = [];
		this.errors = [];
	}

	async runTests() {
		console.log(chalk.blue.bold('🚀 Starting AI Integration Tests\n'));

		try {
			// Test 1: Check if server is running
			await this.testServerHealth();

			// Test 2: Test taxonomy endpoints
			await this.testTaxonomyEndpoints();

			// Test 3: Test AI product submission
			await this.testAIProductSubmission();

			// Test 4: Test AI product management
			await this.testAIProductManagement();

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

	async testTaxonomyEndpoints() {
		console.log(chalk.yellow('📚 Testing taxonomy endpoints...'));

		try {
			// Test GET /api/taxonomy
			const response = await axios.get(`${BASE_URL}/api/taxonomy`, {
				headers: { 'Authorization': `Bearer ${ADMIN_TOKEN}` }
			});

			if (response.status === 200 && response.data.success) {
				console.log(chalk.green('✅ Taxonomy retrieved successfully'));
				console.log(chalk.gray(`   - Total categories: ${response.data.data.stats.totalCategories}`));
				console.log(chalk.gray(`   - Main categories: ${response.data.data.stats.mainCategories}`));
				this.results.push({ test: 'Get Taxonomy', status: 'PASS' });
			} else {
				throw new Error('Failed to retrieve taxonomy');
			}

			// Test taxonomy stats
			const statsResponse = await axios.get(`${BASE_URL}/api/taxonomy/stats`, {
				headers: { 'Authorization': `Bearer ${ADMIN_TOKEN}` }
			});

			if (statsResponse.status === 200 && statsResponse.data.success) {
				console.log(chalk.green('✅ Taxonomy stats retrieved successfully'));
				this.results.push({ test: 'Get Taxonomy Stats', status: 'PASS' });
			} else {
				throw new Error('Failed to retrieve taxonomy stats');
			}

		} catch (error) {
			console.log(chalk.red('❌ Taxonomy endpoints failed'));
			this.errors.push({ test: 'Taxonomy Endpoints', error: error.message });
		}
	}

	async testAIProductSubmission() {
		console.log(chalk.yellow('🤖 Testing AI product submission...'));

		for (const product of testProducts) {
			try {
				console.log(chalk.gray(`   Testing: ${product.companyName}`));

				const response = await axios.post(`${BASE_URL}/api/ai-products/submit`, product, {
					headers: { 
						'Authorization': `Bearer ${ADMIN_TOKEN}`,
						'Content-Type': 'application/json'
					}
				});

				if (response.status === 201 && response.data.success) {
					console.log(chalk.green(`   ✅ ${product.companyName} submitted successfully`));
					console.log(chalk.gray(`      - AI Status: ${response.data.data.product.aiStatus}`));
					console.log(chalk.gray(`      - Confidence: ${(response.data.data.extraction.confidence * 100).toFixed(1)}%`));
					console.log(chalk.gray(`      - Category: ${response.data.data.categorization.mainCategory} > ${response.data.data.categorization.subCategory}`));
					
					this.results.push({ 
						test: `AI Submission - ${product.companyName}`, 
						status: 'PASS',
						productId: response.data.data.product.id
					});
				} else {
					throw new Error(`Submission failed: ${response.data.message || 'Unknown error'}`);
				}

			} catch (error) {
				console.log(chalk.red(`   ❌ ${product.companyName} submission failed`));
				console.log(chalk.gray(`      Error: ${error.response?.data?.message || error.message}`));
				this.errors.push({ 
					test: `AI Submission - ${product.companyName}`, 
					error: error.response?.data?.message || error.message 
				});
			}
		}
	}

	async testAIProductManagement() {
		console.log(chalk.yellow('📊 Testing AI product management...'));

		try {
			// Test getting AI-generated products
			const response = await axios.get(`${BASE_URL}/api/ai-products/ai-generated`, {
				headers: { 'Authorization': `Bearer ${ADMIN_TOKEN}` }
			});

			if (response.status === 200 && response.data.success) {
				console.log(chalk.green('✅ AI-generated products retrieved successfully'));
				console.log(chalk.gray(`   - Found ${response.data.data.products.length} AI-generated products`));
				this.results.push({ test: 'Get AI Products', status: 'PASS' });
			} else {
				throw new Error('Failed to retrieve AI-generated products');
			}

			// Test getting products needing review
			const reviewResponse = await axios.get(`${BASE_URL}/api/ai-products/needing-review`, {
				headers: { 'Authorization': `Bearer ${ADMIN_TOKEN}` }
			});

			if (reviewResponse.status === 200 && reviewResponse.data.success) {
				console.log(chalk.green('✅ Products needing review retrieved successfully'));
				console.log(chalk.gray(`   - Found ${reviewResponse.data.data.products.length} products needing review`));
				this.results.push({ test: 'Get Products Needing Review', status: 'PASS' });
			} else {
				throw new Error('Failed to retrieve products needing review');
			}

		} catch (error) {
			console.log(chalk.red('❌ AI product management failed'));
			this.errors.push({ test: 'AI Product Management', error: error.message });
		}
	}

	printResults() {
		console.log(chalk.blue.bold('\n📋 Test Results Summary\n'));

		// Print passed tests
		if (this.results.length > 0) {
			console.log(chalk.green.bold('✅ Passed Tests:'));
			this.results.forEach(result => {
				console.log(chalk.green(`   ✓ ${result.test}`));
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
		const passedTests = this.results.length;
		const failedTests = this.errors.length;

		console.log(chalk.blue.bold('\n📊 Summary:'));
		console.log(chalk.gray(`   Total Tests: ${totalTests}`));
		console.log(chalk.green(`   Passed: ${passedTests}`));
		console.log(chalk.red(`   Failed: ${failedTests}`));
		console.log(chalk.gray(`   Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`));

		if (failedTests === 0) {
			console.log(chalk.green.bold('\n🎉 All tests passed! AI integration is working correctly.'));
		} else {
			console.log(chalk.yellow.bold('\n⚠️  Some tests failed. Please check the errors above.'));
		}
	}
}

// Run tests if this file is executed directly
if (require.main === module) {
	const testRunner = new AITestRunner();
	testRunner.runTests().catch(error => {
		console.error(chalk.red.bold('💥 Test runner crashed:'), error.message);
		process.exit(1);
	});
}

module.exports = AITestRunner;
