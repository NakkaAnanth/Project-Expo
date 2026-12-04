const express = require('express');
const {
  getMentorDashboard,
  getAssignedProjects,
  submitFeedback,
  updateProjectStatus,
  evaluateProject,
  getMentorReviews,
  getMentorEvaluations,
} = require('../controllers/mentorController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('mentor'));

router.get('/dashboard', getMentorDashboard);
router.get('/assigned-projects', getAssignedProjects);
router.get('/reviews', getMentorReviews);
router.get('/evaluations', getMentorEvaluations);
router.post('/projects/:id/feedback', validateObjectId('id'), submitFeedback);
router.put('/projects/:id/status', validateObjectId('id'), updateProjectStatus);
router.post('/projects/:id/evaluate', validateObjectId('id'), evaluateProject);

module.exports = router;
