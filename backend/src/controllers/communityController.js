const { validationResult } = require('express-validator');
const Community = require('../models/Community');
const { isCommunityStaff } = require('../utils/communityPermissions');
const notify = require('../utils/notify');

// Escapes regex metacharacters so user-supplied search text can't break the RegExp
// constructor or be interpreted as a pattern (e.g. a city named "St. Mary's (East)")
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// @desc    Create a new community (goes to pending platform approval)
// @route   POST /api/communities
// @access  Private
const createCommunity = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
    }

    const { name, description, city, state, country, tags, rules } = req.body;

    const community = await Community.create({
      name,
      description,
      location: { city, state, country },
      tags: Array.isArray(tags) ? tags : [],
      rules,
      createdBy: req.user._id,
      members: [{ user: req.user._id, role: 'admin', status: 'approved' }],
    });

    res.status(201).json({
      success: true,
      message: 'Community submitted for approval',
      community,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List approved communities, optionally filtered by city and search text
// @route   GET /api/communities
// @access  Public
const listCommunities = async (req, res, next) => {
  try {
    const { city, q, page = 1, limit = 20 } = req.query;

    const filter = { approvalStatus: 'approved' };
    if (city) filter['location.city'] = new RegExp(`^${escapeRegex(city)}$`, 'i');
    if (q) filter.$text = { $search: q };

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);

    const [communities, total] = await Promise.all([
      Community.find(filter)
        .select('-members')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Community.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      communities,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single community's detail
// @route   GET /api/communities/:id
// @access  Public
const getCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id).populate('members.user', 'name avatarUrl');
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }
    res.status(200).json({ success: true, community });
  } catch (error) {
    next(error);
  }
};

// @desc    Communities the authenticated user belongs to (approved membership)
// @route   GET /api/communities/mine
// @access  Private
const listMyCommunities = async (req, res, next) => {
  try {
    const communities = await Community.find({
      members: { $elemMatch: { user: req.user._id, status: 'approved' } },
    }).select('-members');

    res.status(200).json({ success: true, communities });
  } catch (error) {
    next(error);
  }
};

// @desc    Request to join a community
// @route   POST /api/communities/:id/join
// @access  Private
const joinCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }

    const existing = community.findMember(req.user._id);
    if (existing) {
      const message =
        existing.status === 'pending'
          ? 'Your request to join is already pending approval'
          : existing.status === 'approved'
          ? 'You are already a member of this community'
          : 'Your previous request to join was rejected';
      return res.status(400).json({ success: false, message });
    }

    community.members.push({ user: req.user._id, role: 'member', status: 'pending' });
    await community.save();

    const staffIds = community.members
      .filter((m) => isCommunityStaff(m))
      .map((m) => m.user);
    await notify({
      recipients: staffIds,
      type: 'join_request',
      message: `${req.user.name} requested to join ${community.name}`,
      community: community._id,
    });

    res.status(200).json({ success: true, message: 'Join request submitted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Leave a community
// @route   DELETE /api/communities/:id/members/me
// @access  Private
const leaveCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }

    const member = community.findMember(req.user._id);
    if (!member) {
      return res.status(400).json({ success: false, message: 'You are not a member of this community' });
    }

    community.members = community.members.filter((m) => m.user.toString() !== req.user._id.toString());
    await community.save();

    res.status(200).json({ success: true, message: 'You have left the community' });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve or reject a pending member (moderator/admin only)
// @route   PATCH /api/communities/:id/members/:userId
// @access  Private
const updateMemberStatus = async (req, res, next) => {
  try {
    const { status } = req.body; // 'approved' | 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: "Status must be 'approved' or 'rejected'" });
    }

    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }

    const requester = community.findMember(req.user._id);
    if (!isCommunityStaff(requester)) {
      return res.status(403).json({ success: false, message: 'Only moderators or admins can manage members' });
    }

    const target = community.findMember(req.params.userId);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    target.status = status;
    await community.save();

    await notify({
      recipients: target.user,
      type: 'membership_decision',
      message: `Your request to join ${community.name} was ${status}`,
      community: community._id,
    });

    res.status(200).json({ success: true, message: `Member ${status}` });
  } catch (error) {
    next(error);
  }
};

// @desc    Update community details (moderator/admin only)
// @route   PATCH /api/communities/:id
// @access  Private
const updateCommunity = async (req, res, next) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }

    const requester = community.findMember(req.user._id);
    if (!isCommunityStaff(requester)) {
      return res.status(403).json({ success: false, message: 'Only moderators or admins can edit this community' });
    }

    const { description, rules, tags, coverImageUrl } = req.body;
    if (description !== undefined) community.description = description;
    if (rules !== undefined) community.rules = rules;
    if (tags !== undefined) community.tags = tags;
    if (coverImageUrl !== undefined) community.coverImageUrl = coverImageUrl;

    await community.save();
    res.status(200).json({ success: true, message: 'Community updated', community });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createCommunity,
  listCommunities,
  getCommunity,
  listMyCommunities,
  joinCommunity,
  leaveCommunity,
  updateMemberStatus,
  updateCommunity,
};
