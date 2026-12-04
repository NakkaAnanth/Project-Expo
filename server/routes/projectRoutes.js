const express = require('express');
const {
  createProject,
  getPublicProjects,
  getMyProjects,
  getProjectById,
  updateProject,
  uploadProjectFiles,
  deleteProjectFile,
  deleteProject,
} = require('../controllers/projectController');
const {
  protect,
  optionalAuth,
  authorizeRoles,
} = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getPublicProjects);
router.get('/my-projects', protect, authorizeRoles('student'), getMyProjects);
router.post(
  '/',
  protect,
  authorizeRoles('student', 'admin'),
  upload.array('files', 5),
  createProject
);
router.get('/:id', optionalAuth, validateObjectId('id'), getProjectById);
router.put(
  '/:id',
  protect,
  authorizeRoles('student', 'admin'),
  validateObjectId('id'),
  upload.array('files', 5),
  updateProject
);
router.delete(
  '/:id',
  protect,
  authorizeRoles('student', 'admin'),
  validateObjectId('id'),
  deleteProject
);
router.post(
  '/:id/files',
  protect,
  authorizeRoles('student', 'admin'),
  validateObjectId('id'),
  upload.array('files', 5),
  uploadProjectFiles
);
router.delete(
  '/:id/files/:fileId',
  protect,
  authorizeRoles('student', 'admin'),
  validateObjectId('id'),
  validateObjectId('fileId'),
  deleteProjectFile
);

module.exports = router;
