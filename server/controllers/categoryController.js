import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import Category from '../models/Category.js';
import { CATEGORY_DISPLAY_ORDER } from '../utils/categoryOrder.js';

const slugify = (text) =>
  text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');

const sortCategoriesForDisplay = (categories) =>
  [...categories].sort((a, b) => {
    const aIdx = CATEGORY_DISPLAY_ORDER.indexOf(a.slug);
    const bIdx = CATEGORY_DISPLAY_ORDER.indexOf(b.slug);
    return (aIdx === -1 ? 999 : aIdx) - (bIdx === -1 ? 999 : bIdx);
  });

export const getCategories = asyncHandler(async (req, res) => {
  const categories = sortCategoriesForDisplay(await Category.find());
  res.json({ success: true, count: categories.length, data: categories });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image } = req.body;
  const category = await Category.create({
    name,
    slug: slugify(name),
    description,
    image,
  });
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!category) throw new ErrorResponse('Category not found', 404);
  res.json({ success: true, data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ErrorResponse('Category not found', 404);
  res.json({ success: true, message: 'Category deleted' });
});
