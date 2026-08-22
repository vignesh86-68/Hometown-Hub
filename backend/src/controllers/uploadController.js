// @desc    Upload one or more images (e.g. for a post) and return their URLs
// @route   POST /api/uploads/images
// @access  Private
const uploadImages = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'No image files were provided' });
    }

    // Prefer an explicit BACKEND_URL (needed in production, where frontend and backend
    // are on different origins); fall back to the request's own host for local dev.
    const base = process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`;
    const urls = req.files.map((file) => `${base}/uploads/${file.filename}`);

    res.status(201).json({ success: true, urls });
  } catch (error) {
    next(error);
  }
};

module.exports = { uploadImages };
