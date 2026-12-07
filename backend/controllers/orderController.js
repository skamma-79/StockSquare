
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res, next) => {
  let session;
  let completedTotalAmount = 0;

  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Order items are required',
      });
    }

    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      let totalAmount = 0;
      const orderItems = [];

      for (const item of items) {
        const quantity = Number(item.quantity);

        if (!mongoose.Types.ObjectId.isValid(item.product)) {
          throw new Error('Invalid product ID');
        }

        if (!Number.isInteger(quantity) || quantity < 1) {
          throw new Error('Quantity must be a positive integer');
        }

        const product = await Product.findOneAndUpdate(
          {
            _id: item.product,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!product) {
          throw new Error(
            `Insufficient stock or product not found: ${item.product}`
          );
        }

        totalAmount += product.price * quantity;

        orderItems.push({
          product: product._id,
          quantity,
          price: product.price,
        });
      }

      await Order.create(
        [{
          items: orderItems,
          createdBy: req.user.id,
          totalAmount,
        }],
        { session }
      );

      completedTotalAmount = totalAmount;
    });

    res.status(201).json({
      message: 'Order created successfully',
      totalAmount: completedTotalAmount,
    });
  } catch (error) {
    const clientErrors = [
      'Invalid product ID',
      'Quantity must be a positive integer',
    ];

    if (
      clientErrors.includes(error.message) ||
      error.message.startsWith('Insufficient stock')
    ) {
      const statusCode = error.message.startsWith('Insufficient stock')
        ? 409
        : 400;
      return res.status(statusCode).json({ message: error.message });
    }

    return next(error);
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ createdBy: req.user.id })
      .populate('items.product', 'name sku category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    return next(error);
  }
};

const getAllOrders = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const filter = {};

    if (from || to) {
      filter.createdAt = {};

      if (from) {
        const startDate = new Date(from);

        if (Number.isNaN(startDate.getTime())) {
          return res.status(400).json({ message: 'Invalid from date' });
        }

        startDate.setHours(0, 0, 0, 0);
        filter.createdAt.$gte = startDate;
      }

      if (to) {
        const endDate = new Date(to);

        if (Number.isNaN(endDate.getTime())) {
          return res.status(400).json({ message: 'Invalid to date' });
        }

        endDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = endDate;
      }
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate('createdBy', 'name email')
        .populate('items.product', 'name sku category')
        .sort({ createdAt: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    res.status(200).json({
      totalOrders: total,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      orders,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
};
