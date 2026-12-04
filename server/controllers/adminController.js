const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const MentorProfile = require('../models/MentorProfile');
const Project = require('../models/Project');
const { PROJECT_STATUSES } = require('../models/Project');
const Category = require('../models/Category');
const MentorAssignment = require('../models/MentorAssignment');
const Evaluation = require('../models/Evaluation');
const ExpoSchedule = require('../models/ExpoSchedule');
const {
  populateProjectQuery,
  getProjectByIdPopulated,
  enrichProjects,
} = require('../services/projectService');
const {
  createNotification,
  notifyProjectTeam,
} = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');

const getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalStudents,
    totalMentors,
    totalAdmins,
    totalProjects,
    totalCategories,
    totalSchedules,
    statusAggregation,
    recentRawProjects,
    topEvaluations,
  ] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'mentor' }),
    User.countDocuments({ role: 'admin' }),
    Project.countDocuments(),
    Category.countDocuments(),
    ExpoSchedule.countDocuments(),
    Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    populateProjectQuery(Project.find().sort({ createdAt: -1 }).limit(6)),
    Evaluation.find()
      .populate({
        path: 'projectId',
        select: 'title status category',
        populate: { path: 'category', select: 'name' },
      })
      .populate('mentorId', 'name')
      .sort({ totalScore: -1 })
      .limit(5),
  ]);

  const statusBreakdown = {};
  PROJECT_STATUSES.forEach((s) => {
    statusBreakdown[s] = 0;
  });
  statusAggregation.forEach((entry) => {
    statusBreakdown[entry._id] = entry.count;
  });

  const recentProjects = await enrichProjects(recentRawProjects);

  res.status(200).json({
    success: true,
    stats: {
      totalUsers: totalStudents + totalMentors + totalAdmins,
      totalStudents,
      totalMentors,
      totalAdmins,
      totalProjects,
      totalCategories,
      totalSchedules,
      pendingAssignments: statusBreakdown.Submitted || 0,
      publishedProjects: statusBreakdown.Published || 0,
      evaluatedProjects:
        (statusBreakdown.Evaluated || 0) + (statusBreakdown.Published || 0),
    },
    statusBreakdown,
    recentProjects,
    topEvaluations,
  });
});

const getAllUsers = asyncHandler(async (req, res) => {
  const { role = '', search = '' } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const users = await User.find(filter).sort({ createdAt: -1 }).lean();
  const userIds = users.map((u) => u._id);

  const [studentProfiles, mentorProfiles] = await Promise.all([
    StudentProfile.find({ userId: { $in: userIds } }).lean(),
    MentorProfile.find({ userId: { $in: userIds } }).lean(),
  ]);

  const studentMap = new Map(studentProfiles.map((p) => [p.userId.toString(), p]));
  const mentorMap = new Map(mentorProfiles.map((p) => [p.userId.toString(), p]));

  const hydrated = users.map((user) => ({
    ...user,
    profile:
      user.role === 'student'
        ? studentMap.get(user._id.toString()) || null
        : user.role === 'mentor'
          ? mentorMap.get(user._id.toString()) || null
          : null,
  }));

  res.status(200).json({
    success: true,
    users: hydrated,
  });
});

const updateUserRole = asyncHandler(async (req, res) => {
  const { role, isActive } = req.body;
  const targetUser = await User.findById(req.params.id);

  if (!targetUser) {
    throw new AppError('User not found.', 404);
  }

  if (targetUser._id.toString() === req.user._id.toString()) {
    if (role && role !== 'admin') {
      throw new AppError('Administrators cannot demote their own role.', 400);
    }
    if (isActive === false) {
      throw new AppError('Administrators cannot deactivate their own account.', 400);
    }
  }

  if (role) {
    if (!['student', 'mentor', 'admin'].includes(role)) {
      throw new AppError('Role must be student, mentor, or admin.', 400);
    }
    targetUser.role = role;
    if (role === 'mentor') {
      const hasProfile = await MentorProfile.findOne({ userId: targetUser._id });
      if (!hasProfile) {
        await MentorProfile.create({
          userId: targetUser._id,
          department: 'General Engineering',
          specialization: 'Project Mentoring',
        });
      }
    } else if (role === 'student') {
      const hasProfile = await StudentProfile.findOne({ userId: targetUser._id });
      if (!hasProfile) {
        await StudentProfile.create({
          userId: targetUser._id,
          registrationNumber: `REG-${String(targetUser._id).slice(-6).toUpperCase()}`,
          department: 'Computer Science',
          semester: 1,
        });
      }
    }
  }

  if (typeof isActive === 'boolean') {
    targetUser.isActive = isActive;
  }

  await targetUser.save();

  res.status(200).json({
    success: true,
    message: 'User account updated successfully.',
    user: targetUser,
  });
});

const getAllMentors = asyncHandler(async (req, res) => {
  const mentors = await User.find({ role: 'mentor' }).sort({ name: 1 }).lean();
  const mentorIds = mentors.map((m) => m._id);

  const [profiles, assignments] = await Promise.all([
    MentorProfile.find({ userId: { $in: mentorIds } }).lean(),
    Project.aggregate([
      { $match: { mentorId: { $in: mentorIds } } },
      { $group: { _id: '$mentorId', count: { $sum: 1 } } },
    ]),
  ]);

  const profileMap = new Map(profiles.map((p) => [p.userId.toString(), p]));
  const countMap = new Map(assignments.map((a) => [a._id.toString(), a.count]));

  const hydrated = mentors.map((mentor) => ({
    ...mentor,
    profile: profileMap.get(mentor._id.toString()) || null,
    assignedProjectsCount: countMap.get(mentor._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    mentors: hydrated,
  });
});

const assignMentor = asyncHandler(async (req, res) => {
  const { projectId, mentorId } = req.body;

  if (!projectId || !mentorId) {
    throw new AppError('Both projectId and mentorId are required.', 400);
  }

  const [project, mentor] = await Promise.all([
    getProjectByIdPopulated(projectId),
    User.findById(mentorId),
  ]);

  if (!project) {
    throw new AppError('Project not found.', 404);
  }
  if (!mentor || mentor.role !== 'mentor' || !mentor.isActive) {
    throw new AppError('Selected user must be an active mentor.', 400);
  }

  await MentorAssignment.create({
    projectId: project._id,
    mentorId: mentor._id,
    assignedAt: new Date(),
  });

  project.mentorId = mentor._id;
  if (['Draft', 'Submitted', 'Revision Requested'].includes(project.status)) {
    project.status = 'Under Review';
  }
  await project.save();

  await Promise.all([
    createNotification({
      userId: mentor._id,
      title: 'New Project Assigned',
      message: `You have been assigned to review "${project.title}".`,
    }),
    notifyProjectTeam({
      project,
      title: 'Mentor Assigned to Your Project',
      message: `${mentor.name} has been assigned as mentor for "${project.title}".`,
    }),
  ]);

  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(200).json({
    success: true,
    message: `Assigned ${mentor.name} to "${project.title}".`,
    project: enriched,
  });
});

const getAllProjects = asyncHandler(async (req, res) => {
  const { status = '', category = '', search = '', mentorId = '' } = req.query;
  const filter = {};

  if (status) filter.status = status;
  if (category) filter.category = category;
  if (mentorId) filter.mentorId = mentorId;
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

const publishProject = asyncHandler(async (req, res) => {
  const { isFeatured, publish = true } = req.body || {};
  const project = await getProjectByIdPopulated(req.params.id);

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (publish) {
    if (!['Approved', 'Evaluated', 'Published'].includes(project.status)) {
      throw new AppError(
        'Only Approved or Evaluated projects can be published to the public showcase.',
        400
      );
    }
    project.status = 'Published';
    if (typeof isFeatured === 'boolean') {
      project.isFeatured = isFeatured;
    }
  } else {
    const hasEvaluation = await Evaluation.exists({ projectId: project._id });
    project.status = hasEvaluation ? 'Evaluated' : 'Approved';
    project.isFeatured = false;
  }

  await project.save();

  if (publish) {
    await notifyProjectTeam({
      project,
      title: 'Project Published to Expo Showcase',
      message: `Congratulations! "${project.title}" is now live on the public Expo Showcase.`,
    });
  }

  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(200).json({
    success: true,
    message: publish
      ? 'Project published to public showcase.'
      : 'Project unpublished from public showcase.',
    project: enriched,
  });
});

const updateAdminProjectStatus = asyncHandler(async (req, res) => {
  const { status, isFeatured } = req.body;
  const project = await getProjectByIdPopulated(req.params.id);

  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (status) {
    if (!PROJECT_STATUSES.includes(status)) {
      throw new AppError('Invalid project status.', 400);
    }
    project.status = status;
  }

  if (typeof isFeatured === 'boolean') {
    project.isFeatured = isFeatured;
  }

  await project.save();

  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(200).json({
    success: true,
    message: 'Project updated successfully.',
    project: enriched,
  });
});

const getReports = asyncHandler(async (req, res) => {
  const [categoryStats, statusStats, evaluations, mentorWorkload] = await Promise.all([
    Project.aggregate([
      { $group: { _id: '$category', total: { $sum: 1 } } },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo',
        },
      },
      {
        $project: {
          name: { $ifNull: [{ $arrayElemAt: ['$categoryInfo.name', 0] }, 'Uncategorized'] },
          total: 1,
        },
      },
      { $sort: { total: -1 } },
    ]),
    Project.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Evaluation.find()
      .populate({
        path: 'projectId',
        select: 'title status category studentId',
        populate: [
          { path: 'category', select: 'name' },
          { path: 'studentId', select: 'name email' },
        ],
      })
      .populate('mentorId', 'name email')
      .sort({ totalScore: -1 }),
    Project.aggregate([
      { $match: { mentorId: { $ne: null } } },
      { $group: { _id: '$mentorId', assignedCount: { $sum: 1 } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'mentorInfo',
        },
      },
      {
        $project: {
          mentorName: { $arrayElemAt: ['$mentorInfo.name', 0] },
          mentorEmail: { $arrayElemAt: ['$mentorInfo.email', 0] },
          assignedCount: 1,
        },
      },
      { $sort: { assignedCount: -1 } },
    ]),
  ]);

  const avgScore =
    evaluations.length > 0
      ? Number(
          (
            evaluations.reduce((acc, ev) => acc + (ev.totalScore || 0), 0) /
            evaluations.length
          ).toFixed(1)
        )
      : 0;

  res.status(200).json({
    success: true,
    reports: {
      categoryStats,
      statusStats,
      evaluations,
      mentorWorkload,
      averageScore: avgScore,
    },
  });
});

module.exports = {
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
  getAllMentors,
  assignMentor,
  getAllProjects,
  publishProject,
  updateAdminProjectStatus,
  getReports,
};
