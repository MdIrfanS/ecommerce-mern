import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw } from 'react-icons/fi';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import ProductCard from '../components/product/ProductCard';
import ProductGridSkeleton from '../components/skeletons/ProductGridSkeleton';
import Button from '../components/common/Button';
import { handleImageError, getImageUrl } from '../utils/format';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featRes, latestRes, catRes] = await Promise.all([
          getProducts({ featured: true, limit: 4 }),
          getProducts({ limit: 8, sort: 'newest' }),
          getCategories(),
        ]);
        setFeatured(featRes.data.data);
        setLatest(latestRes.data.data);
        setCategories(catRes.data.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="container-custom py-20 md:py-28">
          <div className="max-w-2xl">
            <span className="rounded-full bg-white/20 px-4 py-1 text-sm font-medium">New Season Collection</span>
            <h1 className="mt-4 text-4xl font-bold leading-tight md:text-5xl lg:text-6xl">
              Discover Amazing Products at Unbeatable Prices
            </h1>
            <p className="mt-4 text-lg text-primary-100">
              Shop the latest trends in electronics, fashion, home & more. Free shipping on orders above ₹500.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/products">
                <Button size="lg" className="!bg-white !text-primary-700 hover:!bg-gray-100">
                  Shop Now <FiArrowRight />
                </Button>
              </Link>
              <Link to="/products?featured=true">
                <Button size="lg" variant="outline" className="!border-white !text-white hover:!bg-white/10">
                  Featured Deals
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-gray-200 bg-white py-8">
        <div className="container-custom grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            { icon: FiTruck, title: 'Free Shipping', desc: 'On orders above ₹500' },
            { icon: FiShield, title: 'Secure Payment', desc: '100% secure checkout' },
            { icon: FiRefreshCw, title: 'Easy Returns', desc: '7-day return policy' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-center gap-4">
              <div className="rounded-full bg-primary-50 p-3 text-primary-600"><Icon className="h-6 w-6" /></div>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-gray-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container-custom py-12">
        <h2 className="text-2xl font-bold">Shop by Category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat._id}`}
              className="group overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
            >
              <div className="aspect-square overflow-hidden bg-gray-100">
                <img
                  src={getImageUrl(cat.image)}
                  alt={cat.name}
                  loading="lazy"
                  onError={handleImageError}
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <p className="p-3 text-center text-sm font-medium">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 py-12">
        <div className="container-custom">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">Featured Products</h2>
            <Link to="/products?featured=true" className="text-sm font-medium text-primary-600 hover:underline">View All</Link>
          </div>
          <div className="mt-6">
            {loading ? <ProductGridSkeleton count={4} /> : (
              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
                {featured.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-custom py-12">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Latest Products</h2>
          <Link to="/products" className="text-sm font-medium text-primary-600 hover:underline">View All</Link>
        </div>
        <div className="mt-6">
          {loading ? <ProductGridSkeleton /> : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {latest.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
