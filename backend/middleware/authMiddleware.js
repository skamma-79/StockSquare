
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is required',
    });
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is required',
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      success: false,
      message: 'Authentication service is not configured',
    });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }

  if (
    !decoded ||
    typeof decoded !== 'object' ||
    !decoded.id ||
    !['admin', 'staff'].includes(decoded.role)
  ) {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token',
    });
  }

  let user;
  try {
    user = await User.findById(decoded.id).select('role status -_id');
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token',
      });
    }

    return next(error);
  }

  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token',
    });
  }

  if (user.status !== 'approved') {
    return res.status(403).json({
      success: false,
      message: `Account is ${user.status}. Contact admin.`,
    });
  }

  req.user = {
    ...decoded,
    role: user.role,
  };
  return next();
};

module.exports = verifyToken;
