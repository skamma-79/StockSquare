
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');

const getAdminDashboard = async (req, res) => {
  try {
    const threshold =
      req.query.threshold === undefined ? 5 : Number(req.query.threshold);

    if (!Number.isInteger(threshold) || threshold < 0) {
      return res.status(400).json({
        message: 'Threshold must be a non-negative integer',
      });
    }

    const { from, to } = req.query;
    const dateFilter = {};

    if (from || to) {
      dateFilter.createdAt = {};

      if (from) {
        const startDate = new Date(`${from}T00:00:00.000Z`);

        if (Number.isNaN(startDate.getTime())) {
          return res.status(400).json({ message: 'Invalid from date' });
        }

        dateFilter.createdAt.$gte = startDate;
      }

      if (to) {
        const endDate = new Date(`${to}T23:59:59.999Z`);

        if (Number.isNaN(endDate.getTime())) {
          return res.status(400).json({ message: 'Invalid to date' });
        }

        dateFilter.createdAt.$lte = endDate;
      }

      if (
        dateFilter.createdAt.$gte &&
        dateFilter.createdAt.$lte &&
        dateFilter.createdAt.$gte > dateFilter.createdAt.$lte
      ) {
        return res.status(400).json({
          message: '"from" date cannot be after "to" date',
        });
      }
    }

    const [
      totalProducts,
      totalStaff,
      pendingStaff,
      totalOrders,
      completedOrders,
      lowStockProducts,
      recentOrders,
      revenueResult,
      dailyRevenue,
    ] = await Promise.all([
      Product.countDocuments(),

      User.countDocuments({ role: 'staff' }),

      User.countDocuments({ role: 'staff', status: 'pending' }),

      Order.countDocuments(dateFilter),

      Order.countDocuments({
        ...dateFilter,
        status: 'completed',
      }),

      Product.find({ stock: { $lte: threshold } })
        .sort({ stock: 1, name: 1 })
        .limit(10)
        .select('name sku category price stock'),

      Order.find(dateFilter)
        .populate('createdBy', 'name email')
        .populate('items.product', 'name sku')
        .sort({ createdAt: -1 })
        .limit(5),

      Order.aggregate([
        {
          $match: {
            ...dateFilter,
            status: 'completed',
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: '$totalAmount' },
          },
        },
      ]),

      Order.aggregate([
        {
          $match: {
            ...dateFilter,
            status: 'completed',
          },
        },
        {
          $group: {
            _id: {
              $dateToString: {
                format: '%Y-%m-%d',
                date: '$createdAt',
              },
            },
            revenue: { $sum: '$totalAmount' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        totalStaff,
        pendingStaff,
        totalOrders,
        completedOrders,
        totalRevenue,
      },
      lowStock: {
        threshold,
        count: await Product.countDocuments({
          stock: { $lte: threshold },
        }),
        products: lowStockProducts,
      },
      recentOrders,
      dailyRevenue,
    });
  } catch (error) {
    console.error('Admin Dashboard Error:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to load admin dashboard',
    });
  }
};

module.exports = { getAdminDashboard };
