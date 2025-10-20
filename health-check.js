#!/usr/bin/env node

/**
 * Quick Health Check Script
 * Verifies that all essential services are running and accessible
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

// Configuration
const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'password123';

class HealthChecker {
	constructor() {
		this.checks = [];
		this.adminToken = null;
	}

	async runHealthCheck() {
		console.log(chalk.blue.bold('🏥 Running Health Check...\n'));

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
			console.error(chalk.red.bold('❌ Health check failed:'), error.message);
			process.exit(1);
		}
	}

	async checkServerHealth() {
		console.log(chalk.yellow('📡 Checking server health...'));
		
		try {
			const response = await axios.get(`${BASE_URL}/`, { timeout: 5000 });
			if (response.status === 200) {
				this.checks.push({ name: 'Server Health', status: 'PASS', message: 'Server is running' });
				console.log(chalk.green('✅ Server is running'));
			} else {
				throw new Error(`Server returned status ${response.status}`);
			}
		} catch (error) {
			this.checks.push({ name: 'Server Health', status: 'FAIL', message: error.message });
			console.log(chalk.red('❌ Server is not accessible'));
			throw error;
		}
	}

	async checkDatabaseHealth() {
		console.log(chalk.yellow('🗄️  Checking database connectivity...'));
		
		try {
			// Try to access a simple endpoint that requires database
			const response = await axios.get(`${BASE_URL}/public/products/list`, { timeout: 10000 });
			if (response.status === 200) {
				this.checks.push({ name: 'Database Health', status: 'PASS', message: 'Database is accessible' });
				console.log(chalk.green('✅ Database is accessible'));
			} else {
				throw new Error('Database not accessible');
			}
		} catch (error) {
			this.checks.push({ name: 'Database Health', status: 'FAIL', message: error.message });
			console.log(chalk.red('❌ Database is not accessible'));
		}
	}

	async checkAuthentication() {
		console.log(chalk.yellow('🔐 Checking authentication...'));
		
		try {
			const response = await axios.post(`${BASE_URL}/auth/login`, {
				email: ADMIN_EMAIL,
				password: ADMIN_PASSWORD
			}, { timeout: 10000 });

			if (response.status === 200 && response.data.success) {
				this.adminToken = response.data.data.token;
				this.checks.push({ name: 'Authentication', status: 'PASS', message: 'Admin login successful' });
				console.log(chalk.green('✅ Authentication is working'));
			} else {
				throw new Error('Authentication failed');
			}
		} catch (error) {
			this.checks.push({ name: 'Authentication', status: 'FAIL', message: error.response?.data?.message || error.message });
			console.log(chalk.red('❌ Authentication failed'));
		}
	}

	async checkCoreAPIs() {
		console.log(chalk.yellow('🔧 Checking core APIs...'));
		
		if (!this.adminToken) {
			this.checks.push({ name: 'Core APIs', status: 'SKIP', message: 'Skipped - no authentication token' });
			console.log(chalk.yellow('⚠️  Skipping core API checks - no authentication'));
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
				console.log(chalk.green('✅ Core APIs are working'));
			} else {
				throw new Error('Core APIs not working');
			}
		} catch (error) {
			this.checks.push({ name: 'Core APIs', status: 'FAIL', message: error.message });
			console.log(chalk.red('❌ Core APIs are not working'));
		}
	}

	async checkPublicAPIs() {
		console.log(chalk.yellow('🌐 Checking public APIs...'));
		
		try {
			// Test public products endpoint
			const productsResponse = await axios.get(`${BASE_URL}/public/products/list`, { timeout: 10000 });
			
			// Test public filters endpoint
			const filtersResponse = await axios.get(`${BASE_URL}/public/filters`, { timeout: 10000 });

			if (productsResponse.status === 200 && filtersResponse.status === 200) {
				this.checks.push({ name: 'Public APIs', status: 'PASS', message: 'Public APIs are working' });
				console.log(chalk.green('✅ Public APIs are working'));
			} else {
				throw new Error('Public APIs not working');
			}
		} catch (error) {
			this.checks.push({ name: 'Public APIs', status: 'FAIL', message: error.message });
			console.log(chalk.red('❌ Public APIs are not working'));
		}
	}

	printResults() {
		console.log(chalk.blue.bold('\n📋 Health Check Results\n'));

		// Print all checks
		this.checks.forEach(check => {
			const status = check.status === 'PASS' ? chalk.green('✅') : 
						  check.status === 'FAIL' ? chalk.red('❌') : 
						  chalk.yellow('⚠️');
			console.log(`${status} ${check.name}: ${check.message}`);
		});

		// Print summary
		const totalChecks = this.checks.length;
		const passedChecks = this.checks.filter(c => c.status === 'PASS').length;
		const failedChecks = this.checks.filter(c => c.status === 'FAIL').length;
		const skippedChecks = this.checks.filter(c => c.status === 'SKIP').length;

		console.log(chalk.blue.bold('\n📊 Summary:'));
		console.log(chalk.gray(`   Total Checks: ${totalChecks}`));
		console.log(chalk.green(`   Passed: ${passedChecks}`));
		console.log(chalk.red(`   Failed: ${failedChecks}`));
		console.log(chalk.yellow(`   Skipped: ${skippedChecks}`));

		if (failedChecks === 0) {
			console.log(chalk.green.bold('\n🎉 All health checks passed! Your API is healthy.'));
		} else {
			console.log(chalk.red.bold('\n⚠️  Some health checks failed. Please check the issues above.'));
		}

		// Print next steps
		console.log(chalk.blue.bold('\n🚀 Next Steps:'));
		if (failedChecks === 0) {
			console.log(chalk.gray('   • Run comprehensive tests: node test-all-apis.js'));
			console.log(chalk.gray('   • Test specific modules: node test-products.js'));
			console.log(chalk.gray('   • Import Postman collection for GUI testing'));
		} else {
			console.log(chalk.gray('   • Check server logs for errors'));
			console.log(chalk.gray('   • Verify environment variables are set'));
			console.log(chalk.gray('   • Ensure database is running and accessible'));
			console.log(chalk.gray('   • Check AWS credentials if using DynamoDB'));
		}
	}
}

// Run health check if this file is executed directly
if (require.main === module) {
	const healthChecker = new HealthChecker();
	healthChecker.runHealthCheck().catch(error => {
		console.error(chalk.red.bold('💥 Health check crashed:'), error.message);
		process.exit(1);
	});
}

module.exports = HealthChecker;
