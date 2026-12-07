
const express = require('express');
const { body, param } = require('express-validator');

const router = express.Router();

const {
  getAllStaff,
  updateStaffStatus,
} = require('../controllers/userController');

const verifyToken = require('../middleware/authMiddleware');
const verifyAdmin = require('../middleware/adminMiddleware');
const validateRequest = require('../middleware/validateRequest');

router.get(
  '/',
  verifyToken,
  verifyAdmin,
  getAllStaff
);

router.patch(
  '/:id/status',
  verifyToken,
  verifyAdmin,
  [
    param('id').isMongoId().withMessage('Invalid staff ID'),
    body('status')
      .isIn(['approved', 'blocked'])
      .withMessage('Status must be approved or blocked'),
  ],
  validateRequest,
  updateStaffStatus
);

module.exports = router;
