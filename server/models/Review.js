const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
    },
    mentorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Mentor reference is required'],
    },
    feedback: {
      type: String,
      required: [true, 'Review feedback is required'],
      trim: true,
      minlength: [5, 'Feedback must be at least 5 characters'],
      maxlength: [2000, 'Feedback cannot exceed 2000 characters'],
    },
    revisionComments: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Revision comments cannot exceed 2000 characters'],
    },
    reviewStatus: {
      type: String,
      enum: {
        values: ['Approved', 'Revision Requested', 'Rejected'],
        message: 'Review status must be Approved, Revision Requested, or Rejected',
      },
      required: [true, 'Review status is required'],
    },
    reviewedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Review', reviewSchema);
