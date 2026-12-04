const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      unique: true,
    },
    mentorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Mentor reference is required'],
    },
    innovation: {
      type: Number,
      required: [true, 'Innovation score is required'],
      min: [0, 'Innovation score must be at least 0'],
      max: [20, 'Innovation score cannot exceed 20'],
    },
    technicalImplementation: {
      type: Number,
      required: [true, 'Technical Implementation score is required'],
      min: [0, 'Technical Implementation score must be at least 0'],
      max: [25, 'Technical Implementation score cannot exceed 25'],
    },
    problemSolving: {
      type: Number,
      required: [true, 'Problem Solving score is required'],
      min: [0, 'Problem Solving score must be at least 0'],
      max: [20, 'Problem Solving score cannot exceed 20'],
    },
    presentation: {
      type: Number,
      required: [true, 'Presentation score is required'],
      min: [0, 'Presentation score must be at least 0'],
      max: [20, 'Presentation score cannot exceed 20'],
    },
    documentation: {
      type: Number,
      required: [true, 'Documentation score is required'],
      min: [0, 'Documentation score must be at least 0'],
      max: [15, 'Documentation score cannot exceed 15'],
    },
    totalScore: {
      type: Number,
      min: [0, 'Total score cannot be negative'],
      max: [100, 'Total score cannot exceed 100'],
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Remarks cannot exceed 2000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

evaluationSchema.pre('validate', function computeTotalScore() {
  const scores = [
    this.innovation,
    this.technicalImplementation,
    this.problemSolving,
    this.presentation,
    this.documentation,
  ];
  if (scores.every((value) => typeof value === 'number' && !Number.isNaN(value))) {
    this.totalScore = scores.reduce((sum, value) => sum + value, 0);
  }
});

module.exports = mongoose.model('Evaluation', evaluationSchema);
