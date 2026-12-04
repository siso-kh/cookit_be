'use strict';

const prisma = require('../config/prisma');
const { ApiError } = require('../middleware/errorHandler');
const { env } = require('../config/env');
const { uploadBuffer } = require('../config/cloudinary');
const toPublicUser = require('../utils/publicUser');

const AVATAR_TRANSFORMATION = [
  { width: 400, height: 400, crop: 'fill', gravity: 'face' },
  { quality: 'auto', fetch_format: 'auto' },
];

const uploadAvatar = async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'An image file is required in the "avatar" field', [
      { field: 'avatar', message: 'No file uploaded' },
    ]);
  }

  const result = await uploadBuffer(req.file.buffer, {
    folder: `${env.cloudinary.folder}/avatars`,
    public_id: `user_${req.user.id}`,
    overwrite: true,
    invalidate: true,
    resource_type: 'image',
    transformation: AVATAR_TRANSFORMATION,
  });

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatarUrl: result.secure_url },
  });

  res.status(200).json({ user: toPublicUser(user), avatarUrl: user.avatarUrl });
};

module.exports = { uploadAvatar };
