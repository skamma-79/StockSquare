
const express = require('express');
const { body, param, query } = require('express-validator');

const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductCategories,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

const verifyToken = require('../middleware/authMiddleware');
const verifyAdmin = require('../middleware/adminMiddleware');
const validateRequest = require('../middleware/validateRequest');

const createProductValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('sku').trim().notEmpty().withMessage('SKU is required'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Price must be zero or greater')
    .toFloat(),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer')
    .toInt(),
  body('description').optional().isString().trim(),
];

const updateProductValidation = [
  param('id').isMongoId().withMessage('Invalid product ID'),
  body('name').optional().trim().notEmpty(),
  body('sku').optional().trim().notEmpty(),
  body('category').optional().trim().notEmpty(),
  body('price').optional().isFloat({ min: 0 }).toFloat(),
  body('stock').optional().isInt({ min: 0 }).toInt(),
  body('description').optional().isString().trim(),
  body().custom((value) => {
    const allowed = ['name', 'sku', 'category', 'price', 'stock', 'description'];
    if (!Object.keys(value).some((key) => allowed.includes(key))) {
      throw new Error('At least one valid product field is required');
    }
    return true;
  }),
];

router.get(
  '/categories',
  verifyToken,
  getProductCategories
);

router.get(
  '/',
  verifyToken,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('search').optional().isString().trim(),
    query('category').optional().isString().trim(),
  ],
  validateRequest,
  getProducts
);

router.post(
  '/',
  verifyToken,
  verifyAdmin,
  createProductValidation,
  validateRequest,
  createProduct
);

router.put(
  '/:id',
  verifyToken,
  verifyAdmin,
  updateProductValidation,
  validateRequest,
  updateProduct
);

router.delete(
  '/:id',
  verifyToken,
  verifyAdmin,
  [param('id').isMongoId().withMessage('Invalid product ID')],
  validateRequest,
  deleteProduct
);

module.exports = router;
