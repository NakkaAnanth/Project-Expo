const express = require('express');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.get('/', getCategories);
router.post('/', protect, authorizeRoles('admin'), createCategory);
router.put('/:id', protect, authorizeRoles('admin'), validateObjectId('id'), updateCategory);
router.delete(
  '/:id',
  protect,
  authorizeRoles('admin'),
  validateObjectId('id'),
  deleteCategory
);

module.exports = router;
