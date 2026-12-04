const Category = require('../models/Category');
const Project = require('../models/Project');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getCategories = asyncHandler(async (req, res) => {
  const [categories, projectCounts] = await Promise.all([
    Category.find().sort({ name: 1 }).lean(),
    Project.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map(
    projectCounts.map((item) => [String(item._id), item.count])
  );

  const enriched = categories.map((cat) => ({
    ...cat,
    projectCount: countMap.get(String(cat._id)) || 0,
  }));

  res.status(200).json({
    success: true,
    categories: enriched,
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const { name, description = '' } = req.body;
  if (!name || !name.trim()) {
    throw new AppError('Category name is required.', 400);
  }

  const category = await Category.create({
    name: name.trim(),
    description: description.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Category created successfully.',
    category,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  if (name !== undefined) category.name = name.trim();
  if (description !== undefined) category.description = description.trim();
  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category updated successfully.',
    category,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    throw new AppError('Category not found.', 404);
  }

  const inUse = await Project.exists({ category: category._id });
  if (inUse) {
    throw new AppError(
      'Cannot delete this category because one or more projects are assigned to it.',
      409
    );
  }

  await Category.findByIdAndDelete(category._id);

  res.status(200).json({
    success: true,
    message: 'Category deleted successfully.',
  });
});

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
