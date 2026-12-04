const mongoose = require('mongoose');

const expoScheduleSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      unique: true,
    },
    date: {
      type: String,
      required: [true, 'Expo date is required'],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'],
    },
    time: {
      type: String,
      required: [true, 'Expo time slot is required'],
      trim: true,
      maxlength: [60, 'Time slot cannot exceed 60 characters'],
    },
    venue: {
      type: String,
      required: [true, 'Venue is required'],
      trim: true,
      maxlength: [150, 'Venue cannot exceed 150 characters'],
    },
    boothNumber: {
      type: String,
      required: [true, 'Booth number is required'],
      trim: true,
      uppercase: true,
      maxlength: [30, 'Booth number cannot exceed 30 characters'],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('ExpoSchedule', expoScheduleSchema);
