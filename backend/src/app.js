const express = require('express');
const cors = require('cors');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const communityRoutes = require('./routes/communityRoutes');
const postRoutes = require('./routes/postRoutes');
const eventRoutes = require('./routes/eventRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const adminRoutes = require('./routes/adminRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Core middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images. In production behind a CDN, this could instead point
// to a cloud storage bucket - kept local/simple here to match project scope.
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Health check - useful for deployment platform uptime checks
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Hometown Hub API is running' });
});

// Feature routes
app.use('/api/auth', authRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/posts', postRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/admin', adminRoutes);

// 404 + error handling (must stay last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;
