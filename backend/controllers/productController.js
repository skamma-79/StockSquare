
const Product = require('../models/Product');

const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);

    return res.status(201).json({
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'SKU already exists' });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }

    return next(error);
  }
};

const getProducts = async (req, res, next) => {
  try {
    const {
      search = '',
      category,
      page = '1',
      limit = '10',
    } = req.query;

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      currentPage < 1 ||
      !Number.isInteger(pageLimit) ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: 'Page must be positive and limit must be between 1 and 100',
      });
    }

    const filter = {};

    if (search.trim()) {
      const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { sku: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    if (category) {
      filter.category = category;
    }

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort({ createdAt: -1 })
        .skip((currentPage - 1) * pageLimit)
        .limit(pageLimit),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      products,
      total,
      page: currentPage,
      limit: pageLimit,
      totalPages: Math.ceil(total / pageLimit),
    });
  } catch (error) {
    return next(error);
  }
};

const getProductCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category', {
      category: { $type: 'string', $ne: '' },
    });

    return res.status(200).json({
      categories: categories.sort((a, b) => a.localeCompare(b)),
    });
  } catch (error) {
    return next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json({
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    if (error.code === 11000) {
      return res.status(409).json({ message: 'SKU already exists' });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }

    return next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    return res.status(200).json({
      message: 'Product deleted successfully',
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid product ID' });
    }

    return next(error);
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductCategories,
  updateProduct,
  deleteProduct,
};
