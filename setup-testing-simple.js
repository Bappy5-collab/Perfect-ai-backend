#!/usr/bin/env node

/**
 * Simple Testing Setup Script (without chalk dependency)
 * Helps set up the environment for testing all APIs
 */

const fs = require('fs');
const path = require('path');

class TestingSetup {
	constructor() {
		this.envFile = '.env';
		this.requiredEnvVars = [
			'ADMIN_SERVER_PORT',
			'AWS_REGION',
			'AWS_ACCESS_KEY_ID',
			'AWS_SECRET_ACCESS_KEY',
			'ACCESS_TOKEN_SECRET',
			'ACCESS_TOKEN_ALGO',
			'ACCESS_TOKEN_LIFE',
			'REFRESH_TOKEN_SECRET',
			'REFRESH_TOKEN_LIFE',
			'REFRESH_TOKEN_ALGO',
			'S3_REGION',
			'S3_ENDPOINT',
			'S3_ENDPOINT_CDN',
			'S3_ACCESS_KEY',
			'S3_SECRET_KEY',
			'S3_BUCKET_NAME'
		];
		this.optionalEnvVars = [
			'OPENAI_API_KEY',
			'ADMIN_EMAIL',
			'ADMIN_PASSWORD',
			'API_BASE_URL'
		];
	}

	async runSetup() {
		console.log('🚀 Setting up API Testing Environment...\n');

		try {
			// Check if .env file exists
			await this.checkEnvFile();

			// Check environment variables
			await this.checkEnvironmentVariables();

			// Check dependencies
			await this.checkDependencies();

			// Setup database
			await this.setupDatabase();

			// Create test admin
			await this.createTestAdmin();

			// Print next steps
			this.printNextSteps();

		} catch (error) {
			console.error('❌ Setup failed:', error.message);
			process.exit(1);
		}
	}

	async checkEnvFile() {
		console.log('📄 Checking .env file...');

		if (!fs.existsSync(this.envFile)) {
			console.log('❌ .env file not found');
			console.log('📝 Creating sample .env file...');

			const sampleEnv = `# Server Configuration
ADMIN_SERVER_PORT=3000
NODE_ENV=development

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_key_here

# JWT Configuration
ACCESS_TOKEN_SECRET=your_access_token_secret_here
ACCESS_TOKEN_ALGO=HS256
ACCESS_TOKEN_LIFE=1h
REFRESH_TOKEN_SECRET=your_refresh_token_secret_here
REFRESH_TOKEN_LIFE=7d
REFRESH_TOKEN_ALGO=HS256

# S3 Configuration
S3_REGION=us-east-1
S3_ENDPOINT=https://s3.amazonaws.com
S3_ENDPOINT_CDN=https://your-cdn-domain.com
S3_ACCESS_KEY=your_s3_access_key_here
S3_SECRET_KEY=your_s3_secret_key_here
S3_BUCKET_NAME=your_s3_bucket_name_here

# OpenAI Configuration (optional, for AI features)
OPENAI_API_KEY=your_openai_api_key_here

# Testing Configuration (optional)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=password123
API_BASE_URL=http://localhost:3000
`;

			fs.writeFileSync(this.envFile, sampleEnv);
			console.log('✅ Sample .env file created');
			console.log('⚠️  Please update the .env file with your actual values');
		} else {
			console.log('✅ .env file found');
		}
	}

	async checkEnvironmentVariables() {
		console.log('🔧 Checking environment variables...');

		require('dotenv').config();
		const missingVars = [];
		const optionalMissingVars = [];

		// Check required variables
		this.requiredEnvVars.forEach(varName => {
			if (!process.env[varName] || process.env[varName].includes('your_') || process.env[varName].includes('_here')) {
				missingVars.push(varName);
			}
		});

		// Check optional variables
		this.optionalEnvVars.forEach(varName => {
			if (!process.env[varName] || process.env[varName].includes('your_') || process.env[varName].includes('_here')) {
				optionalMissingVars.push(varName);
			}
		});

		if (missingVars.length > 0) {
			console.log('❌ Missing required environment variables:');
			missingVars.forEach(varName => {
				console.log(`   • ${varName}`);
			});
			throw new Error('Please set all required environment variables');
		}

		if (optionalMissingVars.length > 0) {
			console.log('⚠️  Missing optional environment variables:');
			optionalMissingVars.forEach(varName => {
				console.log(`   • ${varName}`);
			});
		}

		console.log('✅ Environment variables check completed');
	}

	async checkDependencies() {
		console.log('📦 Checking dependencies...');

		const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
		const requiredDeps = ['axios', 'express', 'jsonwebtoken', 'bcrypt'];

		const missingDeps = requiredDeps.filter(dep => !packageJson.dependencies[dep]);

		if (missingDeps.length > 0) {
			console.log('❌ Missing required dependencies:');
			missingDeps.forEach(dep => {
				console.log(`   • ${dep}`);
			});
			throw new Error('Please install missing dependencies with: npm install');
		}

		console.log('✅ Dependencies check completed');
	}

	async setupDatabase() {
		console.log('🗄️  Setting up database...');

		try {
			// Run DynamoDB setup
			console.log('   Running DynamoDB setup...');
			const { exec } = require('child_process');
			
			await new Promise((resolve, reject) => {
				exec('npm run setup-dynamodb', (error, stdout, stderr) => {
					if (error) {
						console.log('⚠️  DynamoDB setup failed (this might be expected if tables already exist)');
						resolve(); // Don't fail the entire setup
					} else {
						console.log('✅ DynamoDB setup completed');
						resolve();
					}
				});
			});

			// Run manage filters setup
			console.log('   Running manage filters setup...');
			await new Promise((resolve, reject) => {
				exec('npm run setup-manage-filters', (error, stdout, stderr) => {
					if (error) {
						console.log('⚠️  Manage filters setup failed (this might be expected if already initialized)');
						resolve(); // Don't fail the entire setup
					} else {
						console.log('✅ Manage filters setup completed');
						resolve();
					}
				});
			});

		} catch (error) {
			console.log('⚠️  Database setup had issues, but continuing...');
		}
	}

	async createTestAdmin() {
		console.log('👤 Creating test admin...');

		try {
			const { exec } = require('child_process');
			
			await new Promise((resolve, reject) => {
				exec('node create-test-admin.js', (error, stdout, stderr) => {
					if (error) {
						console.log('⚠️  Test admin creation failed (this might be expected if admin already exists)');
						resolve(); // Don't fail the entire setup
					} else {
						console.log('✅ Test admin created');
						resolve();
					}
				});
			});

		} catch (error) {
			console.log('⚠️  Test admin creation had issues, but continuing...');
		}
	}

	printNextSteps() {
		console.log('\n🎉 Setup completed! Here are your next steps:\n');

		console.log('1. Start the server:');
		console.log('   npm run dev');

		console.log('\n2. Run health check:');
		console.log('   npm run health-check');

		console.log('\n3. Run comprehensive tests:');
		console.log('   npm run test-all');

		console.log('\n4. Run specific tests:');
		console.log('   npm run test-admin      # Test admin management');
		console.log('   npm run test-products   # Test product management');
		console.log('   npm run test-ai         # Test AI integration');
		console.log('   npm run test-filters    # Test manage filters');
		console.log('   npm run test-categories # Test category management');

		console.log('\n5. Use Postman collection:');
		console.log('   Import Product_API_Postman_Collection.json');

		console.log('\n6. Manual testing with cURL:');
		console.log('   # Get admin token');
		console.log('   curl -X POST http://localhost:3000/auth/login \\');
		console.log('     -H "Content-Type: application/json" \\');
		console.log('     -d \'{"email": "admin@example.com", "password": "password123"}\'');

		console.log('\n📚 Documentation:');
		console.log('   • COMPREHENSIVE_TESTING_GUIDE.md - Complete testing guide');
		console.log('   • PRODUCT_TESTING_GUIDE.md - Product API specific guide');
		console.log('   • ADMIN_CRUD_API.md - Admin management guide');
		console.log('   • MANAGE_FILTER_API.md - Filter management guide');
		console.log('   • AI_INTEGRATION_README.md - AI features guide');

		console.log('\n⚠️  Important Notes:');
		console.log('   • Make sure your AWS credentials are configured');
		console.log('   • Ensure DynamoDB tables are created');
		console.log('   • Set OpenAI API key for AI features');
		console.log('   • Update admin credentials in .env if needed');
	}
}

// Run setup if this file is executed directly
if (require.main === module) {
	const setup = new TestingSetup();
	setup.runSetup().catch(error => {
		console.error('💥 Setup crashed:', error.message);
		process.exit(1);
	});
}

module.exports = TestingSetup;
