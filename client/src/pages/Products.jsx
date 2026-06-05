import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiFilter } from 'react-icons/fi';
import { getProducts } from '../services/productService';
import { getCategories } from '../services/categoryService';
import { useDebounce } from '../hooks/useDebounce';
import ProductCard from '../components/product/ProductCard';
import ProductFilters from '../components/product/ProductFilters';
import ProductGridSkeleton from '../components/skeletons/ProductGridSkeleton';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';

const SEARCH_DELAY = 400;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const pageTypingRef = useRef(false);

  const debouncedSearch = useDebounce(searchInput, SEARCH_DELAY);
  const isSearchPending = searchInput.trim() !== debouncedSearch.trim();

  const filters = {
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    sort: searchParams.get('sort') || 'newest',
    featured: searchParams.get('featured') || '',
  };

  const page = Number(searchParams.get('page')) || 1;

  const updateFilter = useCallback(
    (key, value) => {
      setSearchParams(
        (prev) => {
          const normalized = typeof value === 'string' ? value.trim() : value;
          if (key === 'search') {
            const current = (prev.get('search') || '').trim();
            if ((normalized || '') === current) return prev;
          }

          const next = new URLSearchParams(prev);
          if (normalized) next.set(key, normalized);
          else next.delete(key);
          next.delete('page');
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const goToPage = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(p));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const urlSearch = searchParams.get('search') || '';

  // Sync page search input when URL changes from header (not while typing in page bar)
  useEffect(() => {
    if (!pageTypingRef.current && searchInput !== urlSearch) {
      setSearchInput(urlSearch);
    }
  }, [urlSearch, searchInput]);

  // Debounced search — only when user types in the page search bar
  useEffect(() => {
    if (!pageTypingRef.current) return;
    pageTypingRef.current = false;

    const nextSearch = debouncedSearch.trim();
    const applied = urlSearch.trim();
    if (nextSearch === applied) return;

    updateFilter('search', nextSearch);
  }, [debouncedSearch, updateFilter, urlSearch]);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data.data))
      .catch(console.error);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 12,
          sort: filters.sort,
        };
        if (filters.search) params.search = filters.search;
        if (filters.category) params.category = filters.category;
        if (filters.minPrice) params.minPrice = filters.minPrice;
        if (filters.maxPrice) params.maxPrice = filters.maxPrice;
        if (filters.featured === 'true') params.featured = true;

        const { data } = await getProducts(params);
        setProducts(data.data);
        setPagination({ page: data.page, pages: data.pages, total: data.total });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [searchParams]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    pageTypingRef.current = false;
    updateFilter('search', searchInput.trim());
  };

  return (
    <div className="container-custom py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {filters.featured === 'true' ? 'Featured Products' : 'All Products'}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isSearchPending ? (
            <span className="text-primary-600">Searching...</span>
          ) : (
            <>
              {pagination.total} product{pagination.total !== 1 ? 's' : ''} found
              {filters.search && (
                <span>
                  {' '}
                  for &quot;<span className="font-medium text-gray-700">{filters.search}</span>&quot;
                </span>
              )}
            </>
          )}
        </p>
      </div>

      <form onSubmit={handleSearchSubmit} className="mb-6 flex gap-2">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            placeholder="Search products..."
            value={searchInput}
            onChange={(e) => {
              pageTypingRef.current = true;
              setSearchInput(e.target.value);
            }}
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            autoComplete="off"
          />
        </div>
        <Button type="submit" disabled={isSearchPending}>
          Search
        </Button>
        <Button
          type="button"
          variant="outline"
          className="lg:hidden"
          onClick={() => setShowFilters(!showFilters)}
        >
          <FiFilter /> Filters
        </Button>
      </form>

      <div className="flex gap-8">
        <aside className={`w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
          <ProductFilters filters={filters} categories={categories} onChange={updateFilter} />
          {filters.featured === 'true' && (
            <button
              onClick={() => updateFilter('featured', '')}
              className="mt-3 text-sm text-primary-600 hover:underline"
            >
              Clear featured filter
            </button>
          )}
        </aside>

        <div className="flex-1">
          {loading ? (
            <ProductGridSkeleton />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Try adjusting your filters or search term."
              action={
                <Button variant="outline" onClick={() => setSearchParams({})}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>

              {pagination.pages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => goToPage(page - 1)}
                  >
                    Previous
                  </Button>
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === pagination.pages || Math.abs(p - page) <= 1)
                    .map((p, idx, arr) => (
                      <span key={p} className="flex items-center gap-2">
                        {idx > 0 && arr[idx - 1] !== p - 1 && (
                          <span className="text-gray-400">...</span>
                        )}
                        <button
                          onClick={() => goToPage(p)}
                          className={`h-9 w-9 rounded-lg text-sm font-medium transition-colors ${
                            p === page
                              ? 'bg-primary-600 text-white'
                              : 'bg-white text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {p}
                        </button>
                      </span>
                    ))}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= pagination.pages}
                    onClick={() => goToPage(page + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
