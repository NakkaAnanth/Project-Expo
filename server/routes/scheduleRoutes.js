const express = require('express');
const {
  getSchedules,
  createOrUpdateSchedule,
  updateSchedule,
  deleteSchedule,
} = require('../controllers/scheduleController');
const {
  protect,
  optionalAuth,
  authorizeRoles,
} = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getSchedules);
router.post('/', protect, authorizeRoles('admin'), createOrUpdateSchedule);
router.put('/:id', protect, authorizeRoles('admin'), validateObjectId('id'), updateSchedule);
router.delete(
  '/:id',
  protect,
  authorizeRoles('admin'),
  validateObjectId('id'),
  deleteSchedule
);

module.exports = router;
