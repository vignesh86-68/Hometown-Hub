const { validationResult } = require('express-validator');
const Event = require('../models/Event');
const Community = require('../models/Community');
const { isCommunityStaff, isApprovedMember } = require('../utils/communityPermissions');
const notify = require('../utils/notify');

const loadCommunityAndMembership = async (communityId, userId) => {
  const community = await Community.findById(communityId);
  if (!community) return { community: null, membership: null };
  const membership = community.findMember(userId);
  return { community, membership };
};

// @desc    Create an event within a community
// @route   POST /api/communities/:communityId/events
// @access  Private (approved members only)
const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
    }

    const { communityId } = req.params;
    const { title, description, location, startAt, endAt } = req.body;

    const { community, membership } = await loadCommunityAndMembership(communityId, req.user._id);
    if (!community) {
      return res.status(404).json({ success: false, message: 'Community not found' });
    }
    if (!isApprovedMember(membership)) {
      return res.status(403).json({ success: false, message: 'Only community members can create events' });
    }

    const event = await Event.create({
      community: communityId,
      createdBy: req.user._id,
      title,
      description,
      location,
      startAt,
      endAt: endAt || undefined,
      attendees: [req.user._id],
    });

    const populated = await event.populate('createdBy', 'name avatarUrl');

    const memberIds = community.members
      .filter((m) => isApprovedMember(m) && m.user.toString() !== req.user._id.toString())
      .map((m) => m.user);
    await notify({
      recipients: memberIds,
      type: 'new_event',
      message: `New event in ${community.name}: ${title}`,
      community: community._id,
      relatedEvent: event._id,
    });

    res.status(201).json({ success: true, message: 'Event created', event: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    List a community's events, upcoming first
// @route   GET /api/communities/:communityId/events
// @access  Public
const listEvents = async (req, res, next) => {
  try {
    const { communityId } = req.params;
    const { when = 'upcoming', page = 1, limit = 20 } = req.query;

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 50);

    const filter = { community: communityId };
    if (when === 'upcoming') filter.startAt = { $gte: new Date() };
    if (when === 'past') filter.startAt = { $lt: new Date() };

    const sortOrder = when === 'past' ? { startAt: -1 } : { startAt: 1 };

    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate('createdBy', 'name avatarUrl')
        .sort(sortOrder)
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum),
      Event.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      events,
      pagination: { page: pageNum, limit: limitNum, total, pages: Math.ceil(total / limitNum) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single event's detail
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name avatarUrl')
      .populate('attendees', 'name avatarUrl');
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    res.status(200).json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

// @desc    RSVP (join) or cancel RSVP for an event (toggle)
// @route   POST /api/events/:id/rsvp
// @access  Private
const toggleRsvp = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const { membership } = await loadCommunityAndMembership(event.community, req.user._id);
    if (!isApprovedMember(membership)) {
      return res.status(403).json({ success: false, message: 'Only community members can RSVP to this event' });
    }

    const alreadyGoing = event.attendees.some((u) => u.toString() === req.user._id.toString());
    if (alreadyGoing) {
      event.attendees = event.attendees.filter((u) => u.toString() !== req.user._id.toString());
    } else {
      event.attendees.push(req.user._id);
    }
    await event.save();

    res.status(200).json({ success: true, attending: !alreadyGoing, attendeeCount: event.attendees.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an event (creator or community staff)
// @route   PATCH /api/events/:id
// @access  Private
const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const { membership } = await loadCommunityAndMembership(event.community, req.user._id);
    const isCreator = event.createdBy.toString() === req.user._id.toString();
    if (!isCreator && !isCommunityStaff(membership)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to edit this event' });
    }

    const { title, description, location, startAt, endAt } = req.body;
    if (title !== undefined) event.title = title;
    if (description !== undefined) event.description = description;
    if (location !== undefined) event.location = location;
    if (startAt !== undefined) event.startAt = startAt;
    if (endAt !== undefined) event.endAt = endAt;

    await event.save();
    res.status(200).json({ success: true, message: 'Event updated', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel/delete an event (creator or community staff)
// @route   DELETE /api/events/:id
// @access  Private
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    const { membership } = await loadCommunityAndMembership(event.community, req.user._id);
    const isCreator = event.createdBy.toString() === req.user._id.toString();
    if (!isCreator && !isCommunityStaff(membership)) {
      return res.status(403).json({ success: false, message: 'You do not have permission to cancel this event' });
    }

    await event.deleteOne();
    res.status(200).json({ success: true, message: 'Event cancelled' });
  } catch (error) {
    next(error);
  }
};

module.exports = { createEvent, listEvents, getEvent, toggleRsvp, updateEvent, deleteEvent };
