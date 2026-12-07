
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

const dateValidation = [
  query('from').optional().isISO8601().withMessage('Invalid from date'),
  query('to').optional().isISO8601().withMessage('Invalid to date'),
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
  dateValidation,
  validateRequest,
  getAllOrders
);

module.exports = router;
