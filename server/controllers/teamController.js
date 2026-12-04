const Team = require('../models/Team');
const User = require('../models/User');
const { createNotification } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const populateTeam = (query) =>
  query
    .populate('leader', 'name email')
    .populate('members', 'name email');

const createTeam = asyncHandler(async (req, res) => {
  const { teamName, memberEmails = [], memberIds = [] } = req.body;

  if (!teamName || !teamName.trim()) {
    throw new AppError('Team name is required.', 400);
  }

  const resolvedMembers = new Set([req.user._id.toString()]);

  if (Array.isArray(memberIds) && memberIds.length > 0) {
    const users = await User.find({
      _id: { $in: memberIds },
      role: 'student',
      isActive: true,
    }).select('_id');
    users.forEach((u) => resolvedMembers.add(u._id.toString()));
  }

  if (Array.isArray(memberEmails) && memberEmails.length > 0) {
    const cleanEmails = [
      ...new Set(
        memberEmails
          .map((email) => String(email).toLowerCase().trim())
          .filter(Boolean)
      ),
    ];

    if (cleanEmails.length > 0) {
      const users = await User.find({
        email: { $in: cleanEmails },
        role: 'student',
        isActive: true,
      }).select('_id email');

      if (users.length !== cleanEmails.length) {
        const foundSet = new Set(users.map((u) => u.email));
        const missing = cleanEmails.filter((e) => !foundSet.has(e));
        throw new AppError(
          `No active student account found for: ${missing.join(', ')}`,
          404
        );
      }

      users.forEach((u) => resolvedMembers.add(u._id.toString()));
    }
  }

  const team = await Team.create({
    teamName: teamName.trim(),
    leader: req.user._id,
    members: [...resolvedMembers],
  });

  const populated = await populateTeam(Team.findById(team._id));

  await Promise.all(
    [...resolvedMembers]
      .filter((id) => id !== req.user._id.toString())
      .map((memberId) =>
        createNotification({
          userId: memberId,
          title: 'Added to Project Team',
          message: `${req.user.name} added you to team "${team.teamName}".`,
        })
      )
  );

  res.status(201).json({
    success: true,
    message: 'Team created successfully.',
    team: populated,
  });
});

const getMyTeams = asyncHandler(async (req, res) => {
  const teams = await populateTeam(
    Team.find({
      $or: [{ leader: req.user._id }, { members: req.user._id }],
    }).sort({ createdAt: -1 })
  );

  res.status(200).json({
    success: true,
    teams,
  });
});

const addMember = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !email.trim()) {
    throw new AppError('Student email is required.', 400);
  }

  const team = await Team.findById(req.params.id);
  if (!team) {
    throw new AppError('Team not found.', 404);
  }

  if (team.leader.toString() !== req.user._id.toString()) {
    throw new AppError('Only the team leader can add members.', 403);
  }

  const student = await User.findOne({
    email: email.toLowerCase().trim(),
    role: 'student',
    isActive: true,
  });
  if (!student) {
    throw new AppError('No active student account found with this email.', 404);
  }

  const alreadyInTeam = team.members.some(
    (m) => m.toString() === student._id.toString()
  );
  if (alreadyInTeam) {
    throw new AppError('This student is already a member of the team.', 409);
  }

  team.members.push(student._id);
  await team.save();

  await createNotification({
    userId: student._id,
    title: 'Added to Project Team',
    message: `${req.user.name} added you to team "${team.teamName}".`,
  });

  const populated = await populateTeam(Team.findById(team._id));

  res.status(200).json({
    success: true,
    message: `${student.name} added to "${team.teamName}".`,
    team: populated,
  });
});

const joinTeam = asyncHandler(async (req, res) => {
  const { teamId } = req.body;
  if (!teamId) {
    throw new AppError('Team ID is required.', 400);
  }

  const team = await Team.findById(teamId);
  if (!team) {
    throw new AppError('Team not found.', 404);
  }

  if (!team.members.some((m) => m.toString() === req.user._id.toString())) {
    team.members.push(req.user._id);
    await team.save();
  }

  const populated = await populateTeam(Team.findById(team._id));

  res.status(200).json({
    success: true,
    message: `Joined team "${team.teamName}" successfully.`,
    team: populated,
  });
});

const listAvailableTeams = asyncHandler(async (req, res) => {
  const teams = await populateTeam(Team.find().sort({ createdAt: -1 }).limit(50));
  res.status(200).json({
    success: true,
    teams,
  });
});

const listStudents = asyncHandler(async (req, res) => {
  const students = await User.find({ role: 'student', isActive: true })
    .select('name email')
    .sort({ name: 1 });

  res.status(200).json({
    success: true,
    students,
  });
});

module.exports = {
  createTeam,
  getMyTeams,
  addMember,
  joinTeam,
  listAvailableTeams,
  listStudents,
};
