
const express = require('express');
const { query } = require('express-validator');

const router = express.Router();

const { getAdminDashboard } = require('../controllers/adminController');

const verifyToken = require('../middleware/authMiddleware');
const verifyAdmin = require('../middleware/adminMiddleware');
const validateRequest = require('../middleware/validateRequest');

router.get(
  '/dashboard',
  verifyToken,
  verifyAdmin,
  [
    query('threshold')
      .optional()
      .isInt({ min: 0 })
      .withMessage('Threshold must be a non-negative integer')
      .toInt(),
    query('from').optional().isISO8601().withMessage('Invalid from date'),
    query('to').optional().isISO8601().withMessage('Invalid to date'),
  ],
  validateRequest,
  getAdminDashboard
);

module.exports = router;
