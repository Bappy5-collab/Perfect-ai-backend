const { S3Client } = require('@aws-sdk/client-s3');
const { STORAGE } = require('./keys')

const endpoint = `https://${STORAGE.ENDPOINT}`

const s3 = new S3Client({
  endpoint,
  region: STORAGE.REGION,
  credentials: {
    accessKeyId: STORAGE.ACCESS_KEY,
    secretAccessKey: STORAGE.SECRET_KEY,
  },
});

module.exports = s3;
