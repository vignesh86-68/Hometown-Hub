const express = require('express');
const { body } = require('express-validator');
const { createPost, listPosts } = require('../controllers/postController');
const { protect } = require('../middleware/auth');

// mergeParams so we can read :communityId from the parent router
const router = express.Router({ mergeParams: true });

const createPostValidation = [
  body('text').trim().notEmpty().withMessage('Post text is required'),
];

router.get('/', listPosts);
router.post('/', protect, createPostValidation, createPost);

module.exports = router;
