'use strict';

const { body } = require('express-validator');

const email = () =>
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email address is required')
    .isLength({ max: 254 })
    .withMessage('Email is too long')
    .normalizeEmail();

const registerRules = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must be between 2 and 60 characters'),
  email(),
  body('password')
    .isString()
    .withMessage('Password must be a string')
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters'),
];

const loginRules = [
  email(),
  body('password').isString().withMessage('Password is required').notEmpty().withMessage('Password is required'),
];

const updateMeRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('Name must be between 2 and 60 characters'),
  body('email').optional().trim().isEmail().withMessage('A valid email address is required').isLength({ max: 254 }).withMessage('Email is too long'),
];

module.exports = { registerRules, loginRules, updateMeRules, email };
