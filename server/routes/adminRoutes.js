const express = require('express');
const {
  getAdminDashboard,
  getAllUsers,
  updateUserRole,
  getAllMentors,
  assignMentor,
  getAllProjects,
  publishProject,
  updateAdminProjectStatus,
  getReports,
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/users', getAllUsers);
router.put('/users/:id/role', validateObjectId('id'), updateUserRole);
router.get('/mentors', getAllMentors);
router.post('/assign-mentor', assignMentor);
router.get('/projects', getAllProjects);
router.put('/projects/:id/publish', validateObjectId('id'), publishProject);
router.put('/projects/:id/status', validateObjectId('id'), updateAdminProjectStatus);
router.get('/reports', getReports);

module.exports = router;
