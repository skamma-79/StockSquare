const User = require('../models/User');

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
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { updateStaffStatus };