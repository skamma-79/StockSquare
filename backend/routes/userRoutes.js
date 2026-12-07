const express = require('express');
const router = express.Router();

const { updateStaffStatus } = require('../controllers/userController');
const verifyToken = require('../middleware/authMiddleware');
const verifyAdmin = require('../middleware/adminMiddleware');

router.patch('/:id/status', verifyToken, verifyAdmin, updateStaffStatus);

module.exports = router;