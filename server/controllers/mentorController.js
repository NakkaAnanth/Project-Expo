const Project = require('../models/Project');
const Review = require('../models/Review');
const Evaluation = require('../models/Evaluation');
const Notification = require('../models/Notification');
const {
  populateProjectQuery,
  getProjectByIdPopulated,
  enrichProjects,
} = require('../services/projectService');
const {
  notifyProjectTeam,
  notifyAdmins,
} = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');

const assertMentorAssignment = (project, mentorId) => {
  if (!project) {
    throw new AppError('Project not found.', 404);
  }
  const assignedId = project.mentorId?._id?.toString() || project.mentorId?.toString();
  if (!assignedId || assignedId !== mentorId.toString()) {
    throw new AppError(
      'Access denied. You are not assigned as the mentor for this project.',
      403
    );
  }
};

const getMentorDashboard = asyncHandler(async (req, res) => {
  const assignedProjects = await populateProjectQuery(
    Project.find({ mentorId: req.user._id }).sort({ updatedAt: -1 })
  );

  const enriched = await enrichProjects(assignedProjects);

  const stats = {
    totalAssigned: enriched.length,
    underReview: enriched.filter((p) => p.status === 'Under Review').length,
    revisionRequested: enriched.filter((p) => p.status === 'Revision Requested').length,
    approved: enriched.filter((p) => p.status === 'Approved').length,
    evaluated: enriched.filter((p) => ['Evaluated', 'Published'].includes(p.status)).length,
  };

  const notifications = await Notification.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(5);

  res.status(200).json({
    success: true,
    stats,
    recentProjects: enriched.slice(0, 6),
    notifications,
  });
});

const getAssignedProjects = asyncHandler(async (req, res) => {
  const { status = '', search = '' } = req.query;
  const filter = { mentorId: req.user._id };

  if (status) {
    filter.status = status;
  }
  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { abstract: regex }, { technologyStack: regex }];
  }

  const rawProjects = await populateProjectQuery(
    Project.find(filter).sort({ updatedAt: -1 })
  );
  const projects = await enrichProjects(rawProjects);

  res.status(200).json({
    success: true,
    projects,
  });
});

const submitFeedback = asyncHandler(async (req, res) => {
  const { feedback, revisionComments = '', reviewStatus } = req.body;

  if (!feedback || feedback.trim().length < 5) {
    throw new AppError('Feedback must be at least 5 characters long.', 400);
  }

  if (!['Approved', 'Revision Requested', 'Rejected'].includes(reviewStatus)) {
    throw new AppError(
      'Review status must be Approved, Revision Requested, or Rejected.',
      400
    );
  }

  if (reviewStatus === 'Revision Requested' && !revisionComments.trim()) {
    throw new AppError(
      'Please provide revision instructions when requesting revisions.',
      400
    );
  }

  const project = await getProjectByIdPopulated(req.params.id);
  assertMentorAssignment(project, req.user._id);

  const review = await Review.create({
    projectId: project._id,
    mentorId: req.user._id,
    feedback: feedback.trim(),
    revisionComments: revisionComments.trim(),
    reviewStatus,
    reviewedAt: new Date(),
  });

  project.status = reviewStatus;
  await project.save();

  await notifyProjectTeam({
    project,
    title: `Project Review: ${reviewStatus}`,
    message: `Your mentor reviewed "${project.title}" and marked it as ${reviewStatus}.`,
  });

  if (reviewStatus === 'Approved') {
    await notifyAdmins({
      title: 'Project Approved by Mentor',
      message: `"${project.title}" has been approved by mentor ${req.user.name}.`,
    });
  }

  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(201).json({
    success: true,
    message: `Review recorded with status "${reviewStatus}".`,
    review,
    project: enriched,
  });
});

const updateProjectStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowed = ['Under Review', 'Revision Requested', 'Approved', 'Rejected'];

  if (!allowed.includes(status)) {
    throw new AppError(`Mentors can only set status to: ${allowed.join(', ')}.`, 400);
  }

  const project = await getProjectByIdPopulated(req.params.id);
  assertMentorAssignment(project, req.user._id);

  project.status = status;
  await project.save();

  await notifyProjectTeam({
    project,
    title: 'Project Status Updated',
    message: `"${project.title}" status was updated to ${status} by your mentor.`,
  });

  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(200).json({
    success: true,
    message: `Project status updated to "${status}".`,
    project: enriched,
  });
});

const evaluateProject = asyncHandler(async (req, res) => {
  const {
    innovation,
    technicalImplementation,
    problemSolving,
    presentation,
    documentation,
    remarks = '',
  } = req.body;

  const numericCheck = (val, label, max) => {
    const num = Number(val);
    if (val === '' || val === undefined || val === null || Number.isNaN(num)) {
      throw new AppError(`${label} mark is required.`, 400);
    }
    if (num < 0 || num > max) {
      throw new AppError(`${label} mark must be between 0 and ${max}.`, 400);
    }
    return num;
  };

  const scores = {
    innovation: numericCheck(innovation, 'Innovation', 20),
    technicalImplementation: numericCheck(
      technicalImplementation,
      'Technical Implementation',
      25
    ),
    problemSolving: numericCheck(problemSolving, 'Problem Solving', 20),
    presentation: numericCheck(presentation, 'Presentation', 20),
    documentation: numericCheck(documentation, 'Documentation', 15),
  };

  const project = await getProjectByIdPopulated(req.params.id);
  assertMentorAssignment(project, req.user._id);

  if (!['Approved', 'Evaluated', 'Published'].includes(project.status)) {
    throw new AppError(
      'Only Approved projects can be evaluated. Please approve the project first.',
      400
    );
  }

  const totalScore =
    scores.innovation +
    scores.technicalImplementation +
    scores.problemSolving +
    scores.presentation +
    scores.documentation;

  const evaluation = await Evaluation.findOneAndUpdate(
    { projectId: project._id },
    {
      $set: {
        projectId: project._id,
        mentorId: req.user._id,
        ...scores,
        totalScore,
        remarks: String(remarks).trim(),
      },
    },
    { new: true, upsert: true, runValidators: true }
  );

  if (project.status === 'Approved') {
    project.status = 'Evaluated';
    await project.save();
  }

  await notifyProjectTeam({
    project,
    title: 'Project Evaluation Completed',
    message: `"${project.title}" received an evaluation score of ${evaluation.totalScore}/100.`,
  });

  await notifyAdmins({
    title: 'Project Evaluated',
    message: `${req.user.name} evaluated "${project.title}" (${evaluation.totalScore}/100).`,
  });

  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(201).json({
    success: true,
    message: 'Project evaluation saved successfully.',
    evaluation,
    project: enriched,
  });
});

const getMentorReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ mentorId: req.user._id })
    .populate({
      path: 'projectId',
      select: 'title status category studentId',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'studentId', select: 'name email' },
      ],
    })
    .sort({ reviewedAt: -1 });

  res.status(200).json({
    success: true,
    reviews,
  });
});

const getMentorEvaluations = asyncHandler(async (req, res) => {
  const evaluations = await Evaluation.find({ mentorId: req.user._id })
    .populate({
      path: 'projectId',
      select: 'title status category studentId',
      populate: [
        { path: 'category', select: 'name' },
        { path: 'studentId', select: 'name email' },
      ],
    })
    .sort({ updatedAt: -1 });

  res.status(200).json({
    success: true,
    evaluations,
  });
});

module.exports = {
  getMentorDashboard,
  getAssignedProjects,
  submitFeedback,
  updateProjectStatus,
  evaluateProject,
  getMentorReviews,
  getMentorEvaluations,
};
