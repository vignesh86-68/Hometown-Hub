const express = require('express');
const { toggleLike, addComment, togglePin, deletePost } = require('../controllers/postController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/:id/like', protect, toggleLike);
router.post('/:id/comments', protect, addComment);
router.patch('/:id/pin', protect, togglePin);
router.delete('/:id', protect, deletePost);

module.exports = router;
