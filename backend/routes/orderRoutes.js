
const express = require('express');
const { body, query } = require('express-validator');

const router = express.Router();

const {
  createOrder,
  getMyOrders,
  getAllOrders,
} = require('../controllers/orderController');

const verifyToken = require('../middleware/authMiddleware');
const verifyAdmin = require('../middleware/adminMiddleware');
const validateRequest = require('../middleware/validateRequest');

const verifyStaff = (req, res, next) => {
  if (!req.user || req.user.role !== 'staff') {
    return res.status(403).json({
      message: 'Only staff members can create orders or view their order history',
    });
  }

  next();
};

const orderValidation = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('At least one order item is required'),
  body('items.*.product')
    .isMongoId()
    .withMessage('Each item must contain a valid product ID'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be a positive integer')
    .toInt(),
];

const ordersQueryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
  query('from').optional().isISO8601().withMessage('Invalid from date'),
  query('to')
    .optional()
    .isISO8601()
    .withMessage('Invalid to date')
    .bail()
    .custom((to, { req }) => {
      const from = req.query.from;
      if (from && new Date(from) > new Date(to)) {
        throw new Error('From date cannot be after To date');
      }

      return true;
    }),
];

router.post(
  '/',
  verifyToken,
  verifyStaff,
  orderValidation,
  validateRequest,
  createOrder
);

router.get(
  '/my-orders',
  verifyToken,
  verifyStaff,
  getMyOrders
);

router.get(
  '/',
  verifyToken,
  verifyAdmin,
  ordersQueryValidation,
  validateRequest,
  getAllOrders
);

module.exports = router;
