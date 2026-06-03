import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import Review from '../models/Review.js';
import Product from '../models/Product.js';

const updateProductRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const numReviews = reviews.length;
  const rating =
    numReviews > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / numReviews : 0;
  await Product.findByIdAndUpdate(productId, { rating: Math.round(rating * 10) / 10, numReviews });
};

export const createReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;

  const existing = await Review.findOne({ user: req.user._id, product: productId });
  if (existing) throw new ErrorResponse('You have already reviewed this product', 400);

  const review = await Review.create({
    user: req.user._id,
    product: productId,
    rating,
    comment,
  });

  await updateProductRating(productId);

  const populated = await Review.findById(review._id).populate('user', 'name avatar');
  res.status(201).json({ success: true, data: populated });
});

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  res.json({ success: true, count: reviews.length, data: reviews });
});
