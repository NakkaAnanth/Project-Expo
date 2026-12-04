const Notification = require('../models/Notification');
const User = require('../models/User');
const Team = require('../models/Team');

const createNotification = async ({ userId, title, message }) => {
  if (!userId) return null;
  return Notification.create({
    userId,
    title,
    message,
  });
};

const notifyMany = async (userIds, { title, message }) => {
  const uniqueIds = [...new Set(userIds.filter(Boolean).map((id) => id.toString()))];
  if (uniqueIds.length === 0) return [];

  const docs = uniqueIds.map((userId) => ({
    userId,
    title,
    message,
  }));
  return Notification.insertMany(docs);
};

const notifyAdmins = async ({ title, message }) => {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  return notifyMany(
    admins.map((admin) => admin._id),
    { title, message }
  );
};

const notifyProjectTeam = async ({ project, title, message }) => {
  const recipientIds = [project.studentId];
  if (project.team) {
    const teamDoc = await Team.findById(project.team).select('leader members');
    if (teamDoc) {
      recipientIds.push(teamDoc.leader, ...(teamDoc.members || []));
    }
  }
  return notifyMany(recipientIds, { title, message });
};

module.exports = {
  createNotification,
  notifyMany,
  notifyAdmins,
  notifyProjectTeam,
};
