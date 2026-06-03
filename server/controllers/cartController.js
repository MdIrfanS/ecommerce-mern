import asyncHandler from '../utils/asyncHandler.js';
import ErrorResponse from '../utils/errorResponse.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name price images stock slug',
  });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate({
      path: 'items.product',
      select: 'name price images stock slug',
    });
  }
  return cart;
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json({ success: true, data: cart });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ErrorResponse('Product not found', 404);
  if (product.stock < quantity) throw new ErrorResponse('Insufficient stock', 400);

  const cart = await getOrCreateCart(req.user._id);
  const existingIndex = cart.items.findIndex(
    (item) => item.product._id.toString() === productId
  );

  if (existingIndex > -1) {
    const newQty = cart.items[existingIndex].quantity + quantity;
    if (newQty > product.stock) throw new ErrorResponse('Insufficient stock', 400);
    cart.items[existingIndex].quantity = newQty;
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  const updated = await getOrCreateCart(req.user._id);
  res.json({ success: true, data: updated });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await getOrCreateCart(req.user._id);

  const item = cart.items.id(req.params.id);
  if (!item) throw new ErrorResponse('Cart item not found', 404);

  const product = await Product.findById(item.product._id || item.product);
  if (quantity > product.stock) throw new ErrorResponse('Insufficient stock', 400);

  if (quantity < 1) {
    item.deleteOne();
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  const updated = await getOrCreateCart(req.user._id);
  res.json({ success: true, data: updated });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.id);
  if (!item) throw new ErrorResponse('Cart item not found', 404);

  item.deleteOne();
  await cart.save();

  const updated = await getOrCreateCart(req.user._id);
  res.json({ success: true, data: updated });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  res.json({ success: true, data: cart });
});
