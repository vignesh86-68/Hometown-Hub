const Community = require('../models/Community');
const User = require('../models/User');

// @desc    List communities awaiting platform approval
// @route   GET /api/admin/communities/pending
// @access  Private (platformAdmin)
const listPendingCommunities = async (req, res, next) => {
  try {
    const communities = await Community.find({ approvalStatus: 'pending' })
      .populate('createdBy', 'name email')
      .sort({ createdAt: 1 });
    res.status(200).json({ success: true, communities });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a community's creation request
// @route   PATCH /api/admin/communities/:id/approval
// @access  Private (platformAdmin)
const setCommunityApproval = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' | 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'approved' or 'rejected'" });
    }

    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }

    community.approvalStatus = status;
    await community.save();

    res.status(200).json({ success: true, message: `Community ${status}`, community });
  } catch (error) {
    next(error);
  }
};

// @desc    List all platform users
// @route   GET /api/admin/users
// @access  Private (platformAdmin)
const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Activate or deactivate a user account
// @route   PATCH /api/admin/users/:id/status
// @access  Private (platformAdmin)
const setUserActiveStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be a boolean' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    user.isActive = isActive;
    await user.save();

    res.status(200).json({ success: true, message: `User ${isActive ? 'activated' : 'deactivated'}` });
  } catch (error) {
    next(error);
  }
};

module.exports = { listPendingCommunities, setCommunityApproval, listUsers, setUserActiveStatus };
