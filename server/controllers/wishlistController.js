import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name price images stock slug rating',
  });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
    wishlist = await Wishlist.findById(wishlist._id).populate({
      path: 'products',
      select: 'name price images stock slug rating',
    });
  }
  return wishlist;
};

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  res.json({ success: true, data: wishlist });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new ErrorResponse('Product not found', 404);

  const wishlist = await getOrCreateWishlist(req.user._id);
  if (!wishlist.products.some((p) => p._id.toString() === productId)) {
    wishlist.products.push(productId);
    await wishlist.save();
  }

  const updated = await getOrCreateWishlist(req.user._id);
  res.json({ success: true, data: updated });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user._id);
  wishlist.products = wishlist.products.filter((p) => p._id.toString() !== req.params.id);
  await wishlist.save();

  const updated = await getOrCreateWishlist(req.user._id);
  res.json({ success: true, data: updated });
});
