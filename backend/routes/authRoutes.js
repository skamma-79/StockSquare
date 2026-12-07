
const express = require('express');
const { body } = require('express-validator');

const router = express.Router();

const {
  registerUser,
  loginUser,
} = require('../controllers/authController');

const validateRequest = require('../middleware/validateRequest');

// Registration validation
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters'),
  ],
  validateRequest,
  registerUser
);

// Login validation
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validateRequest,
  loginUser
);

module.exports = router;
