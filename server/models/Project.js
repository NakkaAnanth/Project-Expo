const mongoose = require('mongoose');

const PROJECT_STATUSES = [
  'Draft',
  'Submitted',
  'Under Review',
  'Revision Requested',
  'Approved',
  'Evaluated',
  'Published',
  'Rejected',
];

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [4, 'Project title must be at least 4 characters'],
      maxlength: [150, 'Project title cannot exceed 150 characters'],
    },
    abstract: {
      type: String,
      required: [true, 'Project abstract is required'],
      trim: true,
      minlength: [20, 'Abstract must be at least 20 characters'],
      maxlength: [1500, 'Abstract cannot exceed 1500 characters'],
    },
    description: {
      type: String,
      required: [true, 'Project description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [10000, 'Description cannot exceed 10000 characters'],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Project category is required'],
    },
    technologyStack: {
      type: [String],
      default: [],
    },
    team: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Team',
      default: null,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student owner is required'],
    },
    mentorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    files: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ProjectFile',
      },
    ],
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUSES,
        message: 'Invalid project status',
      },
      default: 'Draft',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ title: 'text', abstract: 'text', technologyStack: 'text' });

module.exports = mongoose.model('Project', projectSchema);
module.exports.PROJECT_STATUSES = PROJECT_STATUSES;
