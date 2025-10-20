#!/usr/bin/env node

/**
 * S3 Bucket Setup Script
 * Creates the S3 bucket for AI-generated images if it doesn't exist
 */

require('module-alias/register');
const { S3Client, CreateBucketCommand, HeadBucketCommand } = require('@aws-sdk/client-s3');
const { STORAGE } = require('@config/keys');

// Initialize S3 client
const s3Client = new S3Client({
	endpoint: `https://${STORAGE.ENDPOINT}`,
	region: STORAGE.REGION,
	credentials: {
		accessKeyId: STORAGE.ACCESS_KEY,
		secretAccessKey: STORAGE.SECRET_KEY,
	},
});

async function checkBucketExists(bucketName) {
	try {
		await s3Client.send(new HeadBucketCommand({ Bucket: bucketName }));
		return true;
	} catch (error) {
		if (error.name === 'NotFound') {
			return false;
		}
		throw error;
	}
}

async function createBucket(bucketName) {
	try {
		const command = new CreateBucketCommand({
			Bucket: bucketName,
			ACL: 'public-read'
		});
		
		await s3Client.send(command);
		console.log(`✅ Bucket '${bucketName}' created successfully`);
		return true;
	} catch (error) {
		console.error(`❌ Failed to create bucket '${bucketName}':`, error.message);
		return false;
	}
}

async function setupS3Bucket() {
	console.log('🔧 Setting up S3 bucket for AI-generated images...\n');

	// Check if required environment variables are set
	if (!STORAGE.BUCKET_NAME) {
		console.error('❌ S3_BUCKET_NAME environment variable is not set');
		console.log('Please set the following environment variables:');
		console.log('S3_BUCKET_NAME=your-bucket-name');
		console.log('S3_REGION=your-region');
		console.log('S3_ENDPOINT=your-endpoint');
		console.log('S3_ENDPOINT_CDN=your-cdn-endpoint');
		console.log('S3_ACCESS_KEY=your-access-key');
		console.log('S3_SECRET_KEY=your-secret-key');
		process.exit(1);
	}

	console.log(`📦 Bucket name: ${STORAGE.BUCKET_NAME}`);
	console.log(`🌍 Region: ${STORAGE.REGION}`);
	console.log(`🔗 Endpoint: ${STORAGE.ENDPOINT}`);

	try {
		// Check if bucket exists
		console.log('\n🔍 Checking if bucket exists...');
		const exists = await checkBucketExists(STORAGE.BUCKET_NAME);
		
		if (exists) {
			console.log(`✅ Bucket '${STORAGE.BUCKET_NAME}' already exists`);
			console.log('\n🎉 S3 bucket is ready for AI image generation!');
		} else {
			console.log(`❌ Bucket '${STORAGE.BUCKET_NAME}' does not exist`);
			console.log('\n🔨 Creating bucket...');
			
			const created = await createBucket(STORAGE.BUCKET_NAME);
			if (created) {
				console.log('\n🎉 S3 bucket setup completed successfully!');
				console.log('You can now use the AI product submission endpoint.');
			} else {
				console.log('\n❌ Failed to create S3 bucket. Please check your configuration.');
				process.exit(1);
			}
		}

	} catch (error) {
		console.error('\n❌ Error during S3 setup:', error.message);
		
		if (error.name === 'CredentialsError') {
			console.log('\n💡 Make sure your S3 credentials are correct:');
			console.log('- S3_ACCESS_KEY');
			console.log('- S3_SECRET_KEY');
		} else if (error.name === 'InvalidEndpoint') {
			console.log('\n💡 Make sure your S3 endpoint is correct:');
			console.log('- S3_ENDPOINT');
		}
		
		process.exit(1);
	}
}

// Run the setup
if (require.main === module) {
	setupS3Bucket();
}

module.exports = { setupS3Bucket, checkBucketExists, createBucket };
