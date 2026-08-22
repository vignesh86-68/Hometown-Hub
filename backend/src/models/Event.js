const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    community: { type: mongoose.Schema.Types.ObjectId, ref: 'Community', required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [200, 'Location cannot exceed 200 characters'],
      default: '',
    },
    startAt: {
      type: Date,
      required: [true, 'Event start date/time is required'],
    },
    endAt: {
      type: Date,
    },
    attendees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

eventSchema.index({ community: 1, startAt: 1 });

eventSchema.virtual('attendeeCount').get(function attendeeCount() {
  return this.attendees.length;
});

eventSchema.set('toJSON', { virtuals: true });
eventSchema.set('toObject', { virtuals: true });

eventSchema.pre('validate', function validateEndAfterStart(next) {
  if (this.endAt && this.startAt && this.endAt < this.startAt) {
    return next(new Error('Event end time cannot be before the start time'));
  }
  next();
});

module.exports = mongoose.model('Event', eventSchema);
