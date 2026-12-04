'use strict';

const multer = require('multer');
const { ApiError } = require('./errorHandler');

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const AVATAR_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Files are kept in memory and streamed straight to Cloudinary, so nothing is
// ever written to the server's disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    if (!AVATAR_MIME_TYPES.includes(file.mimetype)) {
      return cb(
        new ApiError(400, 'Only JPEG, PNG or WebP images are allowed', [
          { field: 'avatar', message: `Unsupported type: ${file.mimetype}` },
        ])
      );
    }
    return cb(null, true);
  },
});

module.exports = {
  avatarUpload: upload.single('avatar'),
  MAX_AVATAR_BYTES,
  AVATAR_MIME_TYPES,
};
