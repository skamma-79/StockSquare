
const User = require('../models/User');

const getAllStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: 'staff' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.status(200).json({
      totalStaff: staff.length,
      staff,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch staff members' });
  }
};

const updateStaffStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!['approved', 'blocked'].includes(status)) {
      return res.status(400).json({
        message: 'Status must be approved or blocked',
      });
    }

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'staff' },
      { status },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        message: 'Staff user not found',
      });
    }

    res.status(200).json({
      message: `Staff ${status} successfully`,
      user,
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid staff ID' });
    }

    res.status(500).json({ message: 'Failed to update staff status' });
  }
};

module.exports = {
  getAllStaff,
  updateStaffStatus,
};
