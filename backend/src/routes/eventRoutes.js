const express = require('express');
const { getEvent, toggleRsvp, updateEvent, deleteEvent } = require('../controllers/eventController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/:id', getEvent);
router.post('/:id/rsvp', protect, toggleRsvp);
router.patch('/:id', protect, updateEvent);
router.delete('/:id', protect, deleteEvent);

module.exports = router;
