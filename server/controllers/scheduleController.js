const ExpoSchedule = require('../models/ExpoSchedule');
const Project = require('../models/Project');
const { notifyProjectTeam } = require('../services/notificationService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const populateSchedule = (query) =>
  query.populate({
    path: 'projectId',
    select: 'title status category studentId team',
    populate: [
      { path: 'category', select: 'name' },
      { path: 'studentId', select: 'name email' },
      { path: 'team', select: 'teamName' },
    ],
  });

const getSchedules = asyncHandler(async (req, res) => {
  const rawSchedules = await populateSchedule(
    ExpoSchedule.find().sort({ date: 1, boothNumber: 1 })
  );

  const isPrivileged = req.user && ['admin', 'mentor'].includes(req.user.role);
  const schedules = isPrivileged
    ? rawSchedules
    : rawSchedules.filter(
        (s) =>
          s.projectId &&
          ['Approved', 'Evaluated', 'Published'].includes(s.projectId.status)
      );

  res.status(200).json({
    success: true,
    schedules,
  });
});

const createOrUpdateSchedule = asyncHandler(async (req, res) => {
  const { projectId, date, time, venue, boothNumber } = req.body;

  if (!projectId || !date || !time || !venue || !boothNumber) {
    throw new AppError(
      'Project, date, time, venue, and booth number are all required.',
      400
    );
  }

  const project = await Project.findById(projectId);
  if (!project) {
    throw new AppError('Selected project does not exist.', 404);
  }

  if (!['Approved', 'Evaluated', 'Published'].includes(project.status)) {
    throw new AppError(
      'Only Approved, Evaluated, or Published projects can be scheduled for the expo.',
      400
    );
  }

  const normalizedBooth = boothNumber.trim().toUpperCase();
  const conflict = await ExpoSchedule.findOne({
    date: date.trim(),
    time: time.trim(),
    boothNumber: normalizedBooth,
    projectId: { $ne: project._id },
  });

  if (conflict) {
    throw new AppError(
      `Booth ${normalizedBooth} is already booked on ${date} (${time}).`,
      409
    );
  }

  const schedule = await ExpoSchedule.findOneAndUpdate(
    { projectId: project._id },
    {
      $set: {
        projectId: project._id,
        date: date.trim(),
        time: time.trim(),
        venue: venue.trim(),
        boothNumber: normalizedBooth,
      },
    },
    { new: true, upsert: true, runValidators: true }
  );

  await notifyProjectTeam({
    project,
    title: 'Expo Schedule & Booth Assigned',
    message: `"${project.title}" is scheduled on ${schedule.date} (${schedule.time}) at ${schedule.venue}, Booth ${schedule.boothNumber}.`,
  });

  const populated = await populateSchedule(ExpoSchedule.findById(schedule._id));

  res.status(201).json({
    success: true,
    message: 'Expo schedule saved successfully.',
    schedule: populated,
  });
});

const updateSchedule = asyncHandler(async (req, res) => {
  const { date, time, venue, boothNumber } = req.body;
  const schedule = await ExpoSchedule.findById(req.params.id);

  if (!schedule) {
    throw new AppError('Schedule entry not found.', 404);
  }

  const nextDate = date !== undefined ? date.trim() : schedule.date;
  const nextTime = time !== undefined ? time.trim() : schedule.time;
  const nextBooth =
    boothNumber !== undefined ? boothNumber.trim().toUpperCase() : schedule.boothNumber;

  const conflict = await ExpoSchedule.findOne({
    _id: { $ne: schedule._id },
    date: nextDate,
    time: nextTime,
    boothNumber: nextBooth,
  });

  if (conflict) {
    throw new AppError(
      `Booth ${nextBooth} is already assigned for ${nextDate} (${nextTime}).`,
      409
    );
  }

  schedule.date = nextDate;
  schedule.time = nextTime;
  if (venue !== undefined) schedule.venue = venue.trim();
  schedule.boothNumber = nextBooth;
  await schedule.save();

  const populated = await populateSchedule(ExpoSchedule.findById(schedule._id));

  res.status(200).json({
    success: true,
    message: 'Schedule updated successfully.',
    schedule: populated,
  });
});

const deleteSchedule = asyncHandler(async (req, res) => {
  const deleted = await ExpoSchedule.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new AppError('Schedule entry not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Schedule removed successfully.',
  });
});

module.exports = {
  getSchedules,
  createOrUpdateSchedule,
  updateSchedule,
  deleteSchedule,
};
