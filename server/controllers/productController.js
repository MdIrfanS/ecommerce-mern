import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import { CATEGORY_DISPLAY_ORDER } from '../utils/categoryOrder.js';

const slugify = (text) =>
  text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search,
    category,
    minPrice,
    maxPrice,
    sort = 'newest',
    featured,
    page = 1,
    limit = 12,
  } = req.query;

  const query = { isActive: true };

  if (search?.trim()) {
    const term = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { name: { $regex: term, $options: 'i' } },
      { description: { $regex: term, $options: 'i' } },
      { brand: { $regex: term, $options: 'i' } },
    ];
  }
  if (category) query.category = category;
  if (featured === 'true') query.featured = true;
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  const sortOptions = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1 },
  };

  const userSort = sortOptions[sort] || sortOptions.newest;
  const skip = (Number(page) - 1) * Number(limit);
  const total = await Product.countDocuments(query);

  let products;

  // All Categories — group by dropdown order: Electronics → Fashion → Home & Living → Sports → Kids → Books
  if (!category) {
    products = await Product.aggregate([
      { $match: query },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryPop',
        },
      },
      { $unwind: '$categoryPop' },
      {
        $addFields: {
          categoryOrder: {
            $let: {
              vars: {
                idx: { $indexOfArray: [CATEGORY_DISPLAY_ORDER, '$categoryPop.slug'] },
              },
              in: { $cond: [{ $eq: ['$$idx', -1] }, 999, '$$idx'] },
            },
          },
        },
      },
      { $sort: { categoryOrder: 1, ...userSort } },
      { $skip: skip },
      { $limit: Number(limit) },
      {
        $addFields: {
          category: {
            _id: '$categoryPop._id',
            name: '$categoryPop.name',
            slug: '$categoryPop.slug',
          },
        },
      },
      { $project: { categoryPop: 0, categoryOrder: 0 } },
    ]);
  } else {
    products = await Product.find(query)
      .populate('category', 'name slug')
      .sort(userSort)
      .skip(skip)
      .limit(Number(limit));
  }

  res.json({
    success: true,
    count: products.length,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
    data: products,
  });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new ErrorResponse('Product not found', 404);

  const reviews = await Review.find({ product: product._id })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, data: { product, reviews } });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body, createdBy: req.user._id };
  data.slug = slugify(data.name) + '-' + Date.now().toString(36);

  if (req.files?.length) {
    data.images = req.files.map((f) => `/uploads/${f.filename}`);
  } else if (req.body.images) {
    data.images = typeof req.body.images === 'string' ? JSON.parse(req.body.images) : req.body.images;
  }

  const product = await Product.create(data);
  res.status(201).json({ success: true, data: product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  let product = await Product.findById(req.params.id);
  if (!product) throw new ErrorResponse('Product not found', 404);

  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name) + '-' + Date.now().toString(36);

  if (req.files?.length) {
    const newImages = req.files.map((f) => `/uploads/${f.filename}`);
    updates.images = [...(product.images || []), ...newImages];
  }

  product = await Product.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('category', 'name slug');

  res.json({ success: true, data: product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ErrorResponse('Product not found', 404);

  product.isActive = false;
  await product.save();

  res.json({ success: true, message: 'Product removed' });
});
