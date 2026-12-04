const express = require('express');
const Project = require('../models/Project');
const Team = require('../models/Team');
const Notification = require('../models/Notification');
const { populateProjectQuery, enrichProjects } = require('../services/projectService');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get(
  '/dashboard',
  protect,
  authorizeRoles('student'),
  asyncHandler(async (req, res) => {
    const teams = await Team.find({
      $or: [{ leader: req.user._id }, { members: req.user._id }],
    })
      .populate('leader', 'name email')
      .populate('members', 'name email')
      .sort({ createdAt: -1 });

    const teamIds = teams.map((t) => t._id);

    const rawProjects = await populateProjectQuery(
      Project.find({
        $or: [
          { studentId: req.user._id },
          ...(teamIds.length > 0 ? [{ team: { $in: teamIds } }] : []),
        ],
      }).sort({ updatedAt: -1 })
    );

    const projects = await enrichProjects(rawProjects);

    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(8);

    const stats = {
      totalProjects: projects.length,
      submittedOrReview: projects.filter((p) =>
        ['Submitted', 'Under Review'].includes(p.status)
      ).length,
      revisionRequested: projects.filter((p) => p.status === 'Revision Requested')
        .length,
      approvedOrPublished: projects.filter((p) =>
        ['Approved', 'Evaluated', 'Published'].includes(p.status)
      ).length,
      teamsCount: teams.length,
    };

    res.status(200).json({
      success: true,
      stats,
      projects,
      teams,
      notifications,
    });
  })
);

module.exports = router;
