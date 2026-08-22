const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: {
      type: String,
      enum: ['member', 'moderator', 'admin'],
      default: 'member',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const communitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Community name is required'],
      trim: true,
      maxlength: [100, 'Community name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    location: {
      city: { type: String, required: [true, 'City/village is required'], trim: true },
      state: { type: String, trim: true, default: '' },
      country: { type: String, trim: true, default: '' },
    },
    coverImageUrl: { type: String, default: '' },
    tags: [{ type: String, trim: true, lowercase: true }],
    rules: { type: String, maxlength: [2000, 'Rules cannot exceed 2000 characters'], default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [memberSchema],
    // Platform-level approval, distinct from individual member join approval
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

communitySchema.index({ 'location.city': 1 });
communitySchema.index({ name: 'text', description: 'text' });

// Virtual: count of approved members only
communitySchema.virtual('memberCount').get(function memberCount() {
  return this.members.filter((m) => m.status === 'approved').length;
});

communitySchema.set('toJSON', { virtuals: true });
communitySchema.set('toObject', { virtuals: true });

communitySchema.methods.findMember = function findMember(userId) {
  return this.members.find((m) => m.user.toString() === userId.toString());
};

module.exports = mongoose.model('Community', communitySchema);
