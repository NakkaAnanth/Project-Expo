const express = require('express');
const {
  createTeam,
  getMyTeams,
  addMember,
  joinTeam,
  listAvailableTeams,
  listStudents,
} = require('../controllers/teamController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);
router.post('/', authorizeRoles('student'), createTeam);
router.get('/my-teams', authorizeRoles('student'), getMyTeams);
router.get('/available', authorizeRoles('student'), listAvailableTeams);
router.get('/students', authorizeRoles('student', 'admin'), listStudents);
router.post('/join', authorizeRoles('student'), joinTeam);
router.post('/:id/members', authorizeRoles('student'), validateObjectId('id'), addMember);

module.exports = router;
