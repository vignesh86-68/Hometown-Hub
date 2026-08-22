const express = require('express');
const {
  listPendingCommunities,
  setCommunityApproval,
  listUsers,
  setUserActiveStatus,
} = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

// Every route here requires an authenticated platform admin
router.use(protect, requireRole('platformAdmin'));

router.get('/communities/pending', listPendingCommunities);
router.patch('/communities/:id/approval', setCommunityApproval);
router.get('/users', listUsers);
router.patch('/users/:id/status', setUserActiveStatus);

module.exports = router;
