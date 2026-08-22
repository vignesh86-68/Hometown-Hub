const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['join_request', 'membership_decision', 'new_announcement', 'new_event'],
      required: true,
    },
    message: { type: String, required: true, trim: true },
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community' },
    relatedPost: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
    relatedEvent: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipient: 1, createdAt: -1 });

module.exports = mongoose.model('Notification', notificationSchema);
