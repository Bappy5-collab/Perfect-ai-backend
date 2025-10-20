#!/usr/bin/env node

/**
 * AI Environment Setup Script
 * Sets up the environment for AI product submission
 */

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');

class AISetup {
	constructor() {
		this.envPath = path.join(__dirname, '.env');
		this.requiredEnvVars = [
			'OPENAI_API_KEY',
			'AWS_REGION',
			'AWS_ACCESS_KEY_ID',
			'AWS_SECRET_ACCESS_KEY',
			'S3_BUCKET_NAME'
		];
	}

	async run() {
		console.log(chalk.blue.bold('🚀 Setting up AI Environment\n'));

		try {
			// Check if .env file exists
			await this.checkEnvFile();

			// Check required environment variables
			await this.checkEnvVariables();

			// Install dependencies
			await this.installDependencies();

			// Create test script
			await this.createTestScript();

			console.log(chalk.green.bold('\n✅ AI Environment setup completed successfully!'));
			console.log(chalk.yellow('\n📝 Next steps:'));
			console.log(chalk.gray('1. Make sure your OpenAI API key is valid'));
			console.log(chalk.gray('2. Ensure your AWS credentials have S3 and DynamoDB permissions'));
			console.log(chalk.gray('3. Run: npm run test-ai to test the integration'));
			console.log(chalk.gray('4. Start the server: npm run dev'));

		} catch (error) {
			console.error(chalk.red.bold('❌ Setup failed:'), error.message);
			process.exit(1);
		}
	}

	async checkEnvFile() {
		console.log(chalk.yellow('📄 Checking .env file...'));

		if (!fs.existsSync(this.envPath)) {
			console.log(chalk.red('❌ .env file not found'));
			console.log(chalk.yellow('Creating .env file template...'));

			const envTemplate = `# AI Product Submission Environment Variables

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# AWS Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_aws_access_key_here
AWS_SECRET_ACCESS_KEY=your_aws_secret_key_here
S3_BUCKET_NAME=your_s3_bucket_name_here

# Server Configuration
PORT=15500
NODE_ENV=development

# Database Configuration (if using different region)
# DYNAMODB_REGION=us-east-1
`;

			fs.writeFileSync(this.envPath, envTemplate);
			console.log(chalk.green('✅ .env file created with template'));
			console.log(chalk.yellow('⚠️  Please update the .env file with your actual credentials'));
		} else {
			console.log(chalk.green('✅ .env file exists'));
		}
	}

	async checkEnvVariables() {
		console.log(chalk.yellow('🔍 Checking environment variables...'));

		// Load .env file
		require('dotenv').config();

		const missingVars = [];
		const presentVars = [];

		this.requiredEnvVars.forEach(varName => {
			if (!process.env[varName] || process.env[varName].includes('your_')) {
				missingVars.push(varName);
			} else {
				presentVars.push(varName);
			}
		});

		if (presentVars.length > 0) {
			console.log(chalk.green(`✅ Found ${presentVars.length} environment variables:`));
			presentVars.forEach(varName => {
				console.log(chalk.gray(`   ✓ ${varName}`));
			});
		}

		if (missingVars.length > 0) {
			console.log(chalk.red(`❌ Missing or invalid ${missingVars.length} environment variables:`));
			missingVars.forEach(varName => {
				console.log(chalk.gray(`   ✗ ${varName}`));
			});
			console.log(chalk.yellow('\n⚠️  Please update your .env file with the missing variables'));
		}
	}

	async installDependencies() {
		console.log(chalk.yellow('📦 Checking dependencies...'));

		const packageJsonPath = path.join(__dirname, 'package.json');
		const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

		const requiredDeps = ['openai', 'zod'];
		const missingDeps = [];

		requiredDeps.forEach(dep => {
			if (!packageJson.dependencies[dep]) {
				missingDeps.push(dep);
			}
		});

		if (missingDeps.length > 0) {
			console.log(chalk.red(`❌ Missing dependencies: ${missingDeps.join(', ')}`));
			console.log(chalk.yellow('Installing missing dependencies...'));

			const { execSync } = require('child_process');
			try {
				execSync(`npm install ${missingDeps.join(' ')}`, { stdio: 'inherit' });
				console.log(chalk.green('✅ Dependencies installed successfully'));
			} catch (error) {
				console.log(chalk.red('❌ Failed to install dependencies'));
				throw error;
			}
		} else {
			console.log(chalk.green('✅ All required dependencies are installed'));
		}
	}

	async createTestScript() {
		console.log(chalk.yellow('🧪 Setting up test script...'));

		const testScriptPath = path.join(__dirname, 'test-ai-integration.js');
		if (fs.existsSync(testScriptPath)) {
			console.log(chalk.green('✅ Test script already exists'));
		} else {
			console.log(chalk.yellow('⚠️  Test script not found, but it should have been created'));
		}

		// Add test script to package.json
		const packageJsonPath = path.join(__dirname, 'package.json');
		const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

		if (!packageJson.scripts['test-ai']) {
			packageJson.scripts['test-ai'] = 'node test-ai-integration.js';
			fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
			console.log(chalk.green('✅ Added test-ai script to package.json'));
		}
	}
}

// Run setup if this file is executed directly
if (require.main === module) {
	const setup = new AISetup();
	setup.run().catch(error => {
		console.error(chalk.red.bold('💥 Setup crashed:'), error.message);
		process.exit(1);
	});
}

module.exports = AISetup;
