const { validationResult } = require('express-validator');
const Post = require('../models/Post');
const Community = require('../models/Community');
const { isCommunityStaff, isApprovedMember } = require('../utils/communityPermissions');
const notify = require('../utils/notify');

// Helper: load a community and the requesting user's membership within it
const loadCommunityAndMembership = async (communityId, userId) => {
  const community = await Community.findById(communityId);
  if (!community) return { community: null, membership: null };
  const membership = community.findMember(userId);
  return { community, membership };
};

// @desc    Create a post (or announcement, if staff) in a community
// @route   POST /api/communities/:communityId/posts
// @access  Private (approved members only)
const createPost = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
    }

    const { communityId } = req.params;
    const { text, imageUrls, type } = req.body;

    const { community, membership } = await loadCommunityAndMembership(communityId, req.user._id);
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }
    if (!isApprovedMember(membership)) {
      return res.status(403).json({ success: false, message: 'Only community members can post' });
    }

    const requestedType = type === 'announcement' ? 'announcement' : 'post';
    if (requestedType === 'announcement' && !isCommunityStaff(membership)) {
      return res.status(403).json({ success: false, message: 'Only moderators or admins can post announcements' });
    }

    const post = await Post.create({
      community: communityId,
      author: req.user._id,
      type: requestedType,
      text,
      imageUrls: Array.isArray(imageUrls) ? imageUrls.slice(0, 6) : [],
    });

    const populated = await post.populate('author', 'name avatarUrl');

    if (requestedType === 'announcement') {
      const memberIds = community.members
        .filter((m) => isApprovedMember(m) && m.user.toString() !== req.user._id.toString())
        .map((m) => m.user);
      await notify({
        recipients: memberIds,
        type: 'new_announcement',
        message: `New announcement in ${community.name}: ${text.slice(0, 80)}`,
        community: community._id,
        relatedPost: post._id,
      });
    }

    res.status(201).json({ success: true, message: 'Post created', post: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a community's feed (pinned first, then newest)
// @route   GET /api/communities/:communityId/posts
// @access  Public
const listPosts = async (req, res, next) => {
  try {
    const { communityId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);

    const filter = { community: communityId };

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate('author', 'name avatarUrl')
        .populate('comments.author', 'name avatarUrl')
        .sort({ isPinned: -1, createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Post.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      posts,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Like or unlike a post (toggle)
// @route   POST /api/posts/:id/like
// @access  Private
const toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const { membership } = await loadCommunityAndMembership(post.community, req.user._id);
    if (!isApprovedMember(membership)) {
      return res.status(403).json({ success: false, message: 'Only community members can like posts' });
    }

    const alreadyLiked = post.likes.some((u) => u.toString() === req.user._id.toString());
    if (alreadyLiked) {
      post.likes = post.likes.filter((u) => u.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }
    await post.save();

    res.status(200).json({ success: true, liked: !alreadyLiked, likeCount: post.likes.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Add a comment to a post
// @route   POST /api/posts/:id/comments
// @access  Private
const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const { membership } = await loadCommunityAndMembership(post.community, req.user._id);
    if (!isApprovedMember(membership)) {
      return res.status(403).json({ success: false, message: 'Only community members can comment' });
    }

    post.comments.push({ author: req.user._id, text: text.trim() });
    await post.save();
    await post.populate('comments.author', 'name avatarUrl');

    res.status(201).json({ success: true, comments: post.comments });
  } catch (error) {
    next(error);
  }
};

// @desc    Pin or unpin a post (moderator/admin only)
// @route   PATCH /api/posts/:id/pin
// @access  Private
const togglePin = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const { membership } = await loadCommunityAndMembership(post.community, req.user._id);
    if (!isCommunityStaff(membership)) {
      return res.status(403).json({ success: false, message: 'Only moderators or admins can pin posts' });
    }

    post.isPinned = !post.isPinned;
    await post.save();

    res.status(200).json({ success: true, isPinned: post.isPinned });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a post (author, or moderator/admin)
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const { membership } = await loadCommunityAndMembership(post.community, req.user._id);
    const isAuthor = post.author.toString() === req.user._id.toString();

    if (!isAuthor && !isCommunityStaff(membership)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to delete this post' });
    }

    await post.deleteOne();
    res.status(200).json({ success: true, message: 'Post deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPost, listPosts, toggleLike, addComment, togglePin, deletePost };
