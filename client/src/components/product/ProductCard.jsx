import { Link } from 'react-router-dom';
import { FiHeart, FiShoppingCart, FiStar } from 'react-icons/fi';
import { formatPrice, getImageUrl, calcDiscount, handleImageError } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import Badge from '../common/Badge';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const discount = calcDiscount(product.price, product.comparePrice);
  const inWishlist = isInWishlist(product._id);

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product._id);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    toggleWishlist(product._id);
  };

  return (
    <Link
      to={`/products/${product._id}`}
      className="group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-all hover:border-primary-200 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100">
        <img
          src={getImageUrl(product.images?.[0])}
          alt={product.name}
          loading="lazy"
          onError={handleImageError}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {discount > 0 && (
          <Badge variant="danger" className="absolute left-2 top-2">
            -{discount}%
          </Badge>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-medium">Out of Stock</span>
          </div>
        )}
        <button
          onClick={handleWishlist}
          className={`absolute right-2 top-2 rounded-full p-2 transition-colors ${
            inWishlist ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-white'
          }`}
        >
          <FiHeart className={inWishlist ? 'fill-current' : ''} />
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs text-gray-500">{product.category?.name || product.brand}</p>
        <h3 className="mt-1 line-clamp-2 text-sm font-medium text-gray-900 group-hover:text-primary-600">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center gap-1">
          <FiStar className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
          <span className="text-xs text-gray-600">
            {product.rating} ({product.numReviews})
          </span>
        </div>
        <div className="mt-auto flex items-center justify-between pt-3">
          <div>
            <span className="text-base font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.comparePrice > product.price && (
              <span className="ml-2 text-xs text-gray-400 line-through">
                {formatPrice(product.comparePrice)}
              </span>
            )}
          </div>
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="rounded-lg bg-primary-600 p-2 text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
          >
            <FiShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}
