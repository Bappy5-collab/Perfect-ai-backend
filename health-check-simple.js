#!/usr/bin/env node

/**
 * Simple Health Check Script (without chalk dependency)
 * Verifies that all essential services are running and accessible
 */

const axios = require('axios');

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:15500';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@test.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin123!';

class HealthChecker {
	constructor() {
		this.checks = [];
		this.adminToken = null;
	}

	async runHealthCheck() {
		console.log('🏥 Running Health Check...\n');

		try {
			// Check 1: Server is running
			await this.checkServerHealth();

			// Check 2: Database connectivity
			await this.checkDatabaseHealth();

			// Check 3: Authentication
			await this.checkAuthentication();

			// Check 4: Core APIs
			await this.checkCoreAPIs();

			// Check 5: Public APIs
			await this.checkPublicAPIs();

			// Print results
			this.printResults();

		} catch (error) {
			console.error('❌ Health check failed:', error.message);
			process.exit(1);
		}
	}

	async checkServerHealth() {
		console.log('📡 Checking server health...');
		
		try {
			const response = await axios.get(`${BASE_URL}/`, { timeout: 5000 });
			if (response.status === 200) {
				this.checks.push({ name: 'Server Health', status: 'PASS', message: 'Server is running' });
				console.log('✅ Server is running');
			} else {
				throw new Error(`Server returned status ${response.status}`);
			}
		} catch (error) {
			this.checks.push({ name: 'Server Health', status: 'FAIL', message: error.message });
			console.log('❌ Server is not accessible');
			throw error;
		}
	}

	async checkDatabaseHealth() {
		console.log('🗄️  Checking database connectivity...');
		
		try {
			// Try to access a simple endpoint that requires database
			const response = await axios.get(`${BASE_URL}/public/products/list`, { timeout: 10000 });
			if (response.status === 200) {
				this.checks.push({ name: 'Database Health', status: 'PASS', message: 'Database is accessible' });
				console.log('✅ Database is accessible');
			} else {
				throw new Error('Database not accessible');
			}
		} catch (error) {
			this.checks.push({ name: 'Database Health', status: 'FAIL', message: error.message });
			console.log('❌ Database is not accessible');
		}
	}

	async checkAuthentication() {
		console.log('🔐 Checking authentication...');
		
		try {
			const response = await axios.post(`${BASE_URL}/auth/login`, {
				email: ADMIN_EMAIL,
				password: ADMIN_PASSWORD
			}, { timeout: 10000 });

			if (response.status === 200 && response.data.success) {
				this.adminToken = response.data.token;
				this.checks.push({ name: 'Authentication', status: 'PASS', message: 'Admin login successful' });
				console.log('✅ Authentication is working');
			} else {
				throw new Error('Authentication failed');
			}
		} catch (error) {
			this.checks.push({ name: 'Authentication', status: 'FAIL', message: error.response?.data?.message || error.message });
			console.log('❌ Authentication failed');
		}
	}

	async checkCoreAPIs() {
		console.log('🔧 Checking core APIs...');
		
		if (!this.adminToken) {
			this.checks.push({ name: 'Core APIs', status: 'SKIP', message: 'Skipped - no authentication token' });
			console.log('⚠️  Skipping core API checks - no authentication');
			return;
		}

		try {
			// Test admin profile endpoint
			const profileResponse = await axios.get(`${BASE_URL}/api/management/admins/profile/me`, {
				headers: { 'Authorization': `Bearer ${this.adminToken}` },
				timeout: 10000
			});

			if (profileResponse.status === 200 && profileResponse.data.success) {
				this.checks.push({ name: 'Core APIs', status: 'PASS', message: 'Admin APIs are working' });
				console.log('✅ Core APIs are working');
			} else {
				throw new Error('Core APIs not working');
			}
		} catch (error) {
			this.checks.push({ name: 'Core APIs', status: 'FAIL', message: error.message });
			console.log('❌ Core APIs are not working');
		}
	}

	async checkPublicAPIs() {
		console.log('🌐 Checking public APIs...');
		
		try {
			// Test public products endpoint
			const productsResponse = await axios.get(`${BASE_URL}/public/products/list`, { timeout: 10000 });
			
			// Test public filters endpoint
			const filtersResponse = await axios.get(`${BASE_URL}/public/filters`, { timeout: 10000 });

			if (productsResponse.status === 200 && filtersResponse.status === 200) {
				this.checks.push({ name: 'Public APIs', status: 'PASS', message: 'Public APIs are working' });
				console.log('✅ Public APIs are working');
			} else {
				throw new Error('Public APIs not working');
			}
		} catch (error) {
			this.checks.push({ name: 'Public APIs', status: 'FAIL', message: error.message });
			console.log('❌ Public APIs are not working');
		}
	}

	printResults() {
		console.log('\n📋 Health Check Results\n');

		// Print all checks
		this.checks.forEach(check => {
			const status = check.status === 'PASS' ? '✅' : 
						  check.status === 'FAIL' ? '❌' : 
						  '⚠️';
			console.log(`${status} ${check.name}: ${check.message}`);
		});

		// Print summary
		const totalChecks = this.checks.length;
		const passedChecks = this.checks.filter(c => c.status === 'PASS').length;
		const failedChecks = this.checks.filter(c => c.status === 'FAIL').length;
		const skippedChecks = this.checks.filter(c => c.status === 'SKIP').length;

		console.log('\n📊 Summary:');
		console.log(`   Total Checks: ${totalChecks}`);
		console.log(`   Passed: ${passedChecks}`);
		console.log(`   Failed: ${failedChecks}`);
		console.log(`   Skipped: ${skippedChecks}`);

		if (failedChecks === 0) {
			console.log('\n🎉 All health checks passed! Your API is healthy.');
		} else {
			console.log('\n⚠️  Some health checks failed. Please check the issues above.');
		}

		// Print next steps
		console.log('\n🚀 Next Steps:');
		if (failedChecks === 0) {
			console.log('   • Run comprehensive tests: npm run test-all');
			console.log('   • Test specific modules: npm run test-products');
			console.log('   • Import Postman collection for GUI testing');
		} else {
			console.log('   • Check server logs for errors');
			console.log('   • Verify environment variables are set');
			console.log('   • Ensure database is running and accessible');
			console.log('   • Check AWS credentials if using DynamoDB');
		}
	}
}

// Run health check if this file is executed directly
if (require.main === module) {
	const healthChecker = new HealthChecker();
	healthChecker.runHealthCheck().catch(error => {
		console.error('💥 Health check crashed:', error.message);
		process.exit(1);
	});
}

module.exports = HealthChecker;
