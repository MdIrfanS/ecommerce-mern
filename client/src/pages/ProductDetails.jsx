import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  FiHeart,
  FiShoppingCart,
  FiStar,
  FiChevronLeft,
  FiMinus,
  FiPlus,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getProduct } from '../services/productService';
import { createReview } from '../services/reviewService';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getImageUrl, calcDiscount, handleImageError } from '../utils/format';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await getProduct(id);
        setProduct(data.data.product);
        setReviews(data.data.reviews);
      } catch {
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!product) {
    return (
      <div className="container-custom py-16 text-center">
        <p className="text-gray-500">Product not found.</p>
        <Link to="/products" className="mt-4 inline-block text-primary-600 hover:underline">
          Back to products
        </Link>
      </div>
    );
  }

  const discount = calcDiscount(product.price, product.comparePrice);
  const inWishlist = isInWishlist(product._id);
  const images = product.images?.length ? product.images : [''];

  const handleAddToCart = async () => {
    setAdding(true);
    try {
      await addToCart(product._id, quantity);
    } finally {
      setAdding(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to leave a review');
      return;
    }
    setSubmittingReview(true);
    try {
      const { data } = await createReview({
        productId: product._id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
      });
      setReviews((prev) => [data.data, ...prev]);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container-custom py-8">
      <Link to="/products" className="mb-6 inline-flex items-center gap-1 text-sm text-primary-600 hover:underline">
        <FiChevronLeft /> Back to Products
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-xl border border-gray-200 bg-gray-100">
            <img
              src={getImageUrl(images[selectedImage])}
              alt={product.name}
              onError={handleImageError}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg border-2 ${
                    selectedImage === idx ? 'border-primary-600' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={getImageUrl(img)}
                    alt=""
                    onError={handleImageError}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-500">{product.category?.name}</p>
          <h1 className="mt-1 text-2xl font-bold text-gray-900 md:text-3xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <FiStar
                  key={star}
                  className={`h-4 w-4 ${
                    star <= Math.round(product.rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm text-gray-600">
              {product.rating} ({product.numReviews} reviews)
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">
                  {formatPrice(product.comparePrice)}
                </span>
                <Badge variant="danger">-{discount}%</Badge>
              </>
            )}
          </div>

          <p className="mt-2 text-sm font-medium text-gray-700">
            {product.stock > 0 ? (
              <span className="text-green-600">{product.stock} in stock</span>
            ) : (
              <span className="text-red-600">Out of stock</span>
            )}
          </p>

          <p className="mt-4 text-gray-600">{product.description}</p>

          {product.brand && (
            <p className="mt-2 text-sm text-gray-500">
              Brand: <span className="font-medium">{product.brand}</span>
            </p>
          )}

          <div className="mt-6 flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">Quantity:</span>
            <div className="flex items-center rounded-lg border border-gray-300">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-gray-600 hover:bg-gray-50"
                disabled={quantity <= 1}
              >
                <FiMinus />
              </button>
              <span className="w-10 text-center text-sm font-medium">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                className="p-2 text-gray-600 hover:bg-gray-50"
                disabled={quantity >= product.stock}
              >
                <FiPlus />
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              onClick={handleAddToCart}
              loading={adding}
              disabled={product.stock === 0}
              className="flex-1 sm:flex-none"
            >
              <FiShoppingCart /> Add to Cart
            </Button>
            <Button
              variant="outline"
              onClick={() => toggleWishlist(product._id)}
              className={inWishlist ? '!border-red-500 !text-red-500' : ''}
            >
              <FiHeart className={inWishlist ? 'fill-current' : ''} />
              {inWishlist ? 'In Wishlist' : 'Add to Wishlist'}
            </Button>
          </div>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-bold">Customer Reviews</h2>

        <form onSubmit={handleReviewSubmit} className="mt-6 rounded-xl border border-gray-200 bg-white p-6">
          <h3 className="font-semibold">Write a Review</h3>
          <div className="mt-3">
            <label className="mb-1 block text-sm font-medium text-gray-700">Rating</label>
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Star{r > 1 ? 's' : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3">
            <label className="mb-1 block text-sm font-medium text-gray-700">Comment</label>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              required
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              placeholder="Share your experience..."
            />
          </div>
          <Button type="submit" loading={submittingReview} className="mt-4">
            Submit Review
          </Button>
        </form>

        <div className="mt-6 space-y-4">
          {reviews.length === 0 ? (
            <p className="text-gray-500">No reviews yet. Be the first to review!</p>
          ) : (
            reviews.map((review) => (
              <div key={review._id} className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{review.user?.name || 'Anonymous'}</span>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FiStar
                        key={star}
                        className={`h-3.5 w-3.5 ${
                          star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="mt-2 text-gray-600">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
