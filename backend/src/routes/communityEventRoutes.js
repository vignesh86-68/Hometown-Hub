const express = require('express');
const { body } = require('express-validator');
const { createEvent, listEvents } = require('../controllers/eventController');
const { protect } = require('../middleware/auth');

const router = express.Router({ mergeParams: true });

const createEventValidation = [
  body('title').trim().notEmpty().withMessage('Event title is required'),
  body('startAt').isISO8601().withMessage('A valid start date/time is required'),
];

router.get('/', listEvents);
router.post('/', protect, createEventValidation, createEvent);

module.exports = router;
