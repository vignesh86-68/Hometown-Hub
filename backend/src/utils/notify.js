const Notification = require('../models/Notification');

// Fire-and-forget style helper - failures are logged but never block the calling action
const notify = async ({ recipients, type, message, community, relatedPost, relatedEvent }) => {
  try {
    const ids = Array.isArray(recipients) ? recipients : [recipients];
    if (ids.length === 0) return;

    const docs = ids.map((recipient) => ({
      recipient,
      type,
      message,
      community,
      relatedPost,
      relatedEvent,
    }));

    await Notification.insertMany(docs);
  } catch (error) {
    console.error(`Failed to create notification(s): ${error.message}`);
  }
};

module.exports = notify;
