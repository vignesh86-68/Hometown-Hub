const express = require('express');
const { body } = require('express-validator');
const {
  createCommunity,
  listCommunities,
  getCommunity,
  listMyCommunities,
  joinCommunity,
  leaveCommunity,
  updateMemberStatus,
  updateCommunity,
} = require('../controllers/communityController');
const { protect } = require('../middleware/auth');
const communityPostRoutes = require('./communityPostRoutes');
const communityEventRoutes = require('./communityEventRoutes');

const router = express.Router();

const createValidation = [
  body('name').trim().notEmpty().withMessage('Community name is required'),
  body('city').trim().notEmpty().withMessage('City/village is required'),
];

// Order matters: static paths before the /:id param route
router.get('/mine', protect, listMyCommunities);
router.get('/', listCommunities);
router.post('/', protect, createValidation, createCommunity);
router.get('/:id', getCommunity);
router.patch('/:id', protect, updateCommunity);
router.post('/:id/join', protect, joinCommunity);
router.delete('/:id/members/me', protect, leaveCommunity);
router.patch('/:id/members/:userId', protect, updateMemberStatus);
router.use('/:communityId/posts', communityPostRoutes);
router.use('/:communityId/events', communityEventRoutes);

module.exports = router;
