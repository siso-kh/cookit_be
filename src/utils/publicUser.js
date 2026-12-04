'use strict';

/**
 * Picks the fields that may leave the API. `passwordHash` is never included,
 * so no endpoint can leak it by accident.
 */
const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatarUrl: user.avatarUrl ?? null,
  createdAt: user.createdAt,
});

module.exports = toPublicUser;
