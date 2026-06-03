import { Link } from 'react-router-dom';
import { FiHeart } from 'react-icons/fi';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/product/ProductCard';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

export default function Wishlist() {
  const { wishlist } = useWishlist();
  const products = wishlist.products || [];

  return (
    <div className="container-custom py-8">
      <h1 className="text-2xl font-bold">My Wishlist</h1>
      <p className="mt-1 text-sm text-gray-500">
        {products.length} item{products.length !== 1 ? 's' : ''} saved
      </p>

      {products.length === 0 ? (
        <EmptyState
          icon={FiHeart}
          title="Your wishlist is empty"
          description="Save products you love to find them later."
          action={
            <Link to="/products">
              <Button>Browse Products</Button>
            </Link>
          }
        />
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
