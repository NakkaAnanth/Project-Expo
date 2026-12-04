const fs = require('fs');
const path = require('path');
const Project = require('../models/Project');
const ProjectFile = require('../models/ProjectFile');
const Category = require('../models/Category');
const Team = require('../models/Team');
const Review = require('../models/Review');
const Evaluation = require('../models/Evaluation');
const ExpoSchedule = require('../models/ExpoSchedule');
const MentorAssignment = require('../models/MentorAssignment');
const {
  populateProjectQuery,
  getProjectByIdPopulated,
  isTeamMember,
  canAccessProject,
  enrichProjects,
} = require('../services/projectService');
const {
  notifyAdmins,
  createNotification,
} = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const escapeRegex = require('../utils/escapeRegex');

const parseTechStack = (raw) => {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    return raw
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const cleanupUploadedTempFiles = (files = []) => {
  files.forEach((file) => {
    if (file?.path && fs.existsSync(file.path)) {
      fs.unlink(file.path, () => {});
    }
  });
};

const attachUploadedFilesToProject = async (project, uploadedFiles = []) => {
  if (!uploadedFiles || uploadedFiles.length === 0) return [];

  const fileDocs = await ProjectFile.insertMany(
    uploadedFiles.map((file) => ({
      projectId: project._id,
      originalName: file.originalname,
      storedName: file.filename,
      fileType: file.mimetype,
      fileSize: file.size,
      filePath: file.path,
    }))
  );

  await Project.findByIdAndUpdate(project._id, {
    $push: { files: { $each: fileDocs.map((doc) => doc._id) } },
  });
  return fileDocs;
};

const createProject = asyncHandler(async (req, res) => {
  const {
    title,
    abstract,
    description,
    category,
    technologyStack,
    team: teamId,
    submitNow,
  } = req.body;

  if (!title || !abstract || !description || !category) {
    cleanupUploadedTempFiles(req.files);
    throw new AppError(
      'Title, abstract, description, and category are required.',
      400
    );
  }

  const categoryExists = await Category.findById(category);
  if (!categoryExists) {
    cleanupUploadedTempFiles(req.files);
    throw new AppError('Selected project category does not exist.', 404);
  }

  let validatedTeamId = null;
  if (teamId) {
    const team = await Team.findById(teamId);
    if (!team) {
      cleanupUploadedTempFiles(req.files);
      throw new AppError('Selected team was not found.', 404);
    }
    const isMember =
      team.leader.toString() === req.user._id.toString() ||
      team.members.some((m) => m.toString() === req.user._id.toString());
    if (!isMember) {
      cleanupUploadedTempFiles(req.files);
      throw new AppError('You can only link teams that you belong to.', 403);
    }
    validatedTeamId = team._id;
  }

  const initialStatus =
    submitNow === true || submitNow === 'true' ? 'Submitted' : 'Draft';

  const project = await Project.create({
    title,
    abstract,
    description,
    category,
    technologyStack: parseTechStack(technologyStack),
    team: validatedTeamId,
    studentId: req.user._id,
    status: initialStatus,
  });

  if (req.files && req.files.length > 0) {
    await attachUploadedFilesToProject(project, req.files);
  }

  if (initialStatus === 'Submitted') {
    await notifyAdmins({
      title: 'New Project Submitted',
      message: `${req.user.name} submitted "${project.title}" for mentor assignment.`,
    });
  }

  const populated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([populated]);

  res.status(201).json({
    success: true,
    message:
      initialStatus === 'Submitted'
        ? 'Project submitted for review successfully.'
        : 'Project draft saved successfully.',
    project: enriched,
  });
});

const getPublicProjects = asyncHandler(async (req, res) => {
  const { search = '', category = '', featured = '', page = 1, limit = 9 } = req.query;

  const filter = { status: 'Published' };
  if (category) {
    filter.category = category;
  }
  if (featured === 'true') {
    filter.isFeatured = true;
  }
  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { title: regex },
      { abstract: regex },
      { technologyStack: regex },
    ];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 9));
  const skip = (pageNum - 1) * limitNum;

  const [total, rawProjects] = await Promise.all([
    Project.countDocuments(filter),
    populateProjectQuery(
      Project.find(filter).sort({ isFeatured: -1, updatedAt: -1 }).skip(skip).limit(limitNum)
    ),
  ]);

  const projects = await enrichProjects(rawProjects);

  res.status(200).json({
    success: true,
    projects,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  });
});

const getMyProjects = asyncHandler(async (req, res) => {
  const { status = '', search = '' } = req.query;

  const myTeams = await Team.find({
    $or: [{ leader: req.user._id }, { members: req.user._id }],
  }).select('_id');

  const teamIds = myTeams.map((t) => t._id);

  const filter = {
    $or: [
      { studentId: req.user._id },
      ...(teamIds.length > 0 ? [{ team: { $in: teamIds } }] : []),
    ],
  };

  if (status) {
    filter.status = status;
  }

  if (search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$and = [
      {
        $or: [{ title: regex }, { abstract: regex }, { technologyStack: regex }],
      },
    ];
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

const getProjectById = asyncHandler(async (req, res) => {
  const project = await getProjectByIdPopulated(req.params.id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (!canAccessProject(project, req.user)) {
    throw new AppError(
      req.user
        ? 'You do not have permission to view this project.'
        : 'Please log in to view non-published projects.',
      req.user ? 403 : 401
    );
  }

  const [enriched] = await enrichProjects([project]);

  res.status(200).json({
    success: true,
    project: enriched,
  });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await getProjectByIdPopulated(req.params.id);
  if (!project) {
    cleanupUploadedTempFiles(req.files);
    throw new AppError('Project not found.', 404);
  }

  if (!isTeamMember(project, req.user._id) && req.user.role !== 'admin') {
    cleanupUploadedTempFiles(req.files);
    throw new AppError('You do not have permission to edit this project.', 403);
  }

  const editableStatuses = ['Draft', 'Submitted', 'Revision Requested'];
  if (req.user.role !== 'admin' && !editableStatuses.includes(project.status)) {
    cleanupUploadedTempFiles(req.files);
    throw new AppError(
      `Projects in "${project.status}" status cannot be edited by students.`,
      400
    );
  }

  const {
    title,
    abstract,
    description,
    category,
    technologyStack,
    team: teamId,
    resubmit,
    submitNow,
  } = req.body;

  if (category) {
    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      cleanupUploadedTempFiles(req.files);
      throw new AppError('Selected category does not exist.', 404);
    }
    project.category = category;
  }

  if (teamId !== undefined) {
    if (!teamId) {
      project.team = null;
    } else {
      const team = await Team.findById(teamId);
      if (!team) {
        cleanupUploadedTempFiles(req.files);
        throw new AppError('Selected team was not found.', 404);
      }
      project.team = team._id;
    }
  }

  if (title !== undefined) project.title = title;
  if (abstract !== undefined) project.abstract = abstract;
  if (description !== undefined) project.description = description;
  if (technologyStack !== undefined) {
    project.technologyStack = parseTechStack(technologyStack);
  }

  const shouldSubmit =
    resubmit === true ||
    resubmit === 'true' ||
    submitNow === true ||
    submitNow === 'true';

  if (shouldSubmit) {
    const wasRevision = project.status === 'Revision Requested';
    project.status = project.mentorId ? 'Under Review' : 'Submitted';

    if (wasRevision && project.mentorId) {
      await createNotification({
        userId: project.mentorId._id || project.mentorId,
        title: 'Project Resubmitted After Revision',
        message: `${req.user.name} updated and resubmitted "${project.title}" for review.`,
      });
    } else if (!project.mentorId) {
      await notifyAdmins({
        title: 'Project Ready for Mentor Assignment',
        message: `${req.user.name} submitted "${project.title}" for review.`,
      });
    }
  }

  await project.save();

  if (req.files && req.files.length > 0) {
    await attachUploadedFilesToProject(project, req.files);
  }

  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(200).json({
    success: true,
    message: shouldSubmit
      ? 'Project updated and submitted successfully.'
      : 'Project updated successfully.',
    project: enriched,
  });
});

const uploadProjectFiles = asyncHandler(async (req, res) => {
  const project = await getProjectByIdPopulated(req.params.id);
  if (!project) {
    cleanupUploadedTempFiles(req.files);
    throw new AppError('Project not found.', 404);
  }

  if (!isTeamMember(project, req.user._id) && req.user.role !== 'admin') {
    cleanupUploadedTempFiles(req.files);
    throw new AppError('You do not have permission to upload files to this project.', 403);
  }

  if (!req.files || req.files.length === 0) {
    throw new AppError('Please select at least one valid file to upload.', 400);
  }

  const fileDocs = await attachUploadedFilesToProject(project, req.files);
  const updated = await getProjectByIdPopulated(project._id);
  const [enriched] = await enrichProjects([updated]);

  res.status(201).json({
    success: true,
    message: `${fileDocs.length} file(s) uploaded successfully.`,
    files: fileDocs,
    project: enriched,
  });
});

const deleteProjectFile = asyncHandler(async (req, res) => {
  const { id: projectId, fileId } = req.params;
  const project = await getProjectByIdPopulated(projectId);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (!isTeamMember(project, req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to remove files from this project.', 403);
  }

  const fileDoc = await ProjectFile.findOne({ _id: fileId, projectId: project._id });
  if (!fileDoc) {
    throw new AppError('File not found on this project.', 404);
  }

  await Project.findByIdAndUpdate(project._id, { $pull: { files: fileId } });
  await ProjectFile.findByIdAndDelete(fileId);

  if (fileDoc.filePath && fs.existsSync(fileDoc.filePath)) {
    fs.unlink(fileDoc.filePath, () => {});
  }

  res.status(200).json({
    success: true,
    message: 'File removed successfully.',
  });
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await getProjectByIdPopulated(req.params.id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  const isOwner =
    (project.studentId?._id?.toString() || project.studentId?.toString()) ===
    req.user._id.toString();

  if (req.user.role !== 'admin' && !isOwner) {
    throw new AppError('Only the project owner or an administrator can delete this project.', 403);
  }

  if (
    req.user.role !== 'admin' &&
    !['Draft', 'Submitted', 'Rejected'].includes(project.status)
  ) {
    throw new AppError(
      'Approved, evaluated, or published projects cannot be deleted by students.',
      400
    );
  }

  const files = await ProjectFile.find({ projectId: project._id });
  files.forEach((f) => {
    if (f.filePath && fs.existsSync(f.filePath)) {
      fs.unlink(f.filePath, () => {});
    }
  });

  await Promise.all([
    ProjectFile.deleteMany({ projectId: project._id }),
    MentorAssignment.deleteMany({ projectId: project._id }),
    Review.deleteMany({ projectId: project._id }),
    Evaluation.deleteMany({ projectId: project._id }),
    ExpoSchedule.deleteMany({ projectId: project._id }),
    Project.findByIdAndDelete(project._id),
  ]);

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully.',
  });
});

const downloadProjectFile = asyncHandler(async (req, res) => {
  const fileDoc = await ProjectFile.findById(req.params.id);
  if (!fileDoc) {
    throw new AppError('Requested file was not found.', 404);
  }

  const project = await getProjectByIdPopulated(fileDoc.projectId);
  if (!project) {
    throw new AppError('Parent project no longer exists.', 404);
  }

  if (!canAccessProject(project, req.user)) {
    throw new AppError(
      req.user
        ? 'You do not have permission to download this file.'
        : 'Please log in to download this file.',
      req.user ? 403 : 401
    );
  }

  const resolvedPath = path.resolve(fileDoc.filePath);
  if (!fs.existsSync(resolvedPath)) {
    throw new AppError('File no longer exists on server storage.', 404);
  }

  res.download(resolvedPath, fileDoc.originalName);
});

module.exports = {
  createProject,
  getPublicProjects,
  getMyProjects,
  getProjectById,
  updateProject,
  uploadProjectFiles,
  deleteProjectFile,
  deleteProject,
  downloadProjectFile,
};
