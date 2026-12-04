const mongoose = require('mongoose');

const mentorProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true,
      maxlength: [150, 'Specialization cannot exceed 150 characters'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MentorProfile', mentorProfileSchema);
