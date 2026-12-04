const Project = require('../models/Project');
const Review = require('../models/Review');
const Evaluation = require('../models/Evaluation');
const ExpoSchedule = require('../models/ExpoSchedule');

const PROJECT_POPULATE_FIELDS = [
  { path: 'category', select: 'name description' },
  { path: 'studentId', select: 'name email phone' },
  { path: 'mentorId', select: 'name email phone' },
  {
    path: 'team',
    select: 'teamName leader members',
    populate: [
      { path: 'leader', select: 'name email' },
      { path: 'members', select: 'name email' },
    ],
  },
  { path: 'files', select: 'originalName storedName fileType fileSize createdAt' },
];

const populateProjectQuery = (query) => {
  PROJECT_POPULATE_FIELDS.forEach((field) => {
    query.populate(field);
  });
  return query;
};

const getProjectByIdPopulated = async (projectId) => {
  return populateProjectQuery(Project.findById(projectId));
};

const isTeamMember = (project, userId) => {
  if (!userId) return false;
  const uid = userId.toString();
  const ownerId = project.studentId?._id?.toString() || project.studentId?.toString();
  if (ownerId === uid) return true;

  if (project.team) {
    const leaderId = project.team.leader?._id?.toString() || project.team.leader?.toString();
    if (leaderId === uid) return true;
    const members = project.team.members || [];
    if (members.some((m) => (m?._id?.toString() || m?.toString()) === uid)) {
      return true;
    }
  }
  return false;
};

const canAccessProject = (project, user) => {
  if (!project) return false;
  if (project.status === 'Published') return true;
  if (!user) return false;

  if (user.role === 'admin') return true;

  if (user.role === 'mentor') {
    const mentorId = project.mentorId?._id?.toString() || project.mentorId?.toString();
    return mentorId === user._id.toString();
  }

  if (user.role === 'student') {
    return isTeamMember(project, user._id);
  }

  return false;
};

const enrichProjects = async (projects) => {
  if (!projects || projects.length === 0) return [];
  const projectIds = projects.map((p) => p._id);

  const [reviews, evaluations, schedules] = await Promise.all([
    Review.find({ projectId: { $in: projectIds } })
      .populate('mentorId', 'name email')
      .sort({ reviewedAt: -1 })
      .lean(),
    Evaluation.find({ projectId: { $in: projectIds } })
      .populate('mentorId', 'name email')
      .lean(),
    ExpoSchedule.find({ projectId: { $in: projectIds } }).lean(),
  ]);

  const reviewsMap = new Map();
  reviews.forEach((rev) => {
    const key = rev.projectId.toString();
    if (!reviewsMap.has(key)) reviewsMap.set(key, []);
    reviewsMap.get(key).push(rev);
  });

  const evalMap = new Map(evaluations.map((ev) => [ev.projectId.toString(), ev]));
  const scheduleMap = new Map(schedules.map((sch) => [sch.projectId.toString(), sch]));

  return projects.map((proj) => {
    const plain = typeof proj.toObject === 'function' ? proj.toObject() : proj;
    const key = plain._id.toString();
    return {
      ...plain,
      reviews: reviewsMap.get(key) || [],
      evaluation: evalMap.get(key) || null,
      schedule: scheduleMap.get(key) || null,
    };
  });
};

module.exports = {
  PROJECT_POPULATE_FIELDS,
  populateProjectQuery,
  getProjectByIdPopulated,
  isTeamMember,
  canAccessProject,
  enrichProjects,
};
