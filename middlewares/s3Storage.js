const multer = require('multer');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { STORAGE } = require('@config/keys');
const s3 = require('@config/s3');

// Custom storage engine for Multer with AWS SDK v3
const s3Storage = ({ filePathBuilder, allowedTypes, maxFileSizeInMB }) => {
  return multer({
    storage: {
      _handleFile: async (req, file, cb) => {
        try {
					// Buffer the file stream to calculate size
          const chunks = [];
          let fileSize = 0;
          for await (const chunk of file.stream) {
            chunks.push(chunk);
            fileSize += chunk.length;
          }
          const buffer = Buffer.concat(chunks);

          // Validate file size against maxFileSizeInMB
          const maxFileSize = maxFileSizeInMB * 1024 * 1024;
          if (fileSize > maxFileSize) {
            return cb(new Error(`File too large. Max size: ${maxFileSizeInMB}MB`));
          }

          const key = await filePathBuilder(req, file); // Dynamic key
					console.log('key', key)
          const params = {
            Bucket: STORAGE.BUCKET_NAME,
            Key: key,
            Body: buffer, // Use buffered content instead of stream
            ContentLength: fileSize, // Explicitly set ContentLength
            ACL: 'public-read',
            ContentType: file.mimetype,
            Metadata: {
              fieldName: file.fieldname,
              originalName: file.originalname,
              mimeType: file.mimetype,
              size: String(fileSize),
              // bucket: STORAGE.BUCKET_NAME,
            },
          };

          const command = new PutObjectCommand(params);
          await s3.send(command);

          // Construct public URL
          const url = `https://${STORAGE.BUCKET_NAME}.${STORAGE.ENDPOINT_CDN}/${key}`;
          cb(null, { key, location: url });
        } catch (err) {
					console.error('Error uploading file:', err);
          cb(err);
        }
      },
      _removeFile: (req, file, cb) => {
        // Optional: Implement file deletion if needed
        cb(null);
      },
    },
    limits: { fileSize: maxFileSizeInMB * 1024 * 1024 }, // Max file size in bytes
    fileFilter: (req, file, cb) => {
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`));
      }
    },
  });
};

module.exports = s3Storage;
