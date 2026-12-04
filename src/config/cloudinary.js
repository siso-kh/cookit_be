'use strict';

const { v2: cloudinary } = require('cloudinary');
const { env } = require('./env');

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

/**
 * Uploads an in-memory buffer (multer memory storage) to Cloudinary.
 * Resolves with the Cloudinary upload result.
 */
const uploadBuffer = (buffer, options = {}) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });

    stream.end(buffer);
  });

module.exports = { cloudinary, uploadBuffer };
