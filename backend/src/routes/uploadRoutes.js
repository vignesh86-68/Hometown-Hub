const express = require('express');
const { uploadImages } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/images', protect, upload.array('images', 6), uploadImages);

module.exports = router;
