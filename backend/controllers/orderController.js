
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
  let session;

  try {
    const { items } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: 'Order items are required',
      });
    }

    session = await mongoose.startSession();

    let totalAmount = 0;
    const orderItems = [];

    await session.withTransaction(async () => {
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
    });

    res.status(201).json({
      message: 'Order created successfully',
      totalAmount,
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
      return res.status(400).json({ message: error.message });
    }

    console.error('Create Order Error:', error);
    res.status(500).json({ message: 'Failed to create order' });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ createdBy: req.user.id })
      .populate('items.product', 'name sku category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch order history',
    });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const { from, to } = req.query;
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

    const orders = await Order.find(filter)
      .populate('createdBy', 'name email')
      .populate('items.product', 'name sku category')
      .sort({ createdAt: -1 });

    res.status(200).json({
      totalOrders: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch all orders' });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getAllOrders,
};
