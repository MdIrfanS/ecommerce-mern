import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { FiSearch, FiShoppingCart, FiHeart, FiUser, FiMenu, FiX, FiLogOut } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useDebounce } from '../../hooks/useDebounce';

const SEARCH_DELAY = 400;

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const debouncedSearch = useDebounce(search, SEARCH_DELAY);
  const userTypingRef = useRef(false);

  const urlSearch = searchParams.get('search') || '';
  const isOnProducts = location.pathname === '/products';

  // Clear header when leaving products; seed from URL when landing on products
  useEffect(() => {
    if (isOnProducts) {
      if (!userTypingRef.current && search !== urlSearch) {
        setSearch(urlSearch);
      }
      return;
    }
    if (search !== '') {
      setSearch('');
    }
    userTypingRef.current = false;
  }, [isOnProducts, urlSearch]);

  const applySearch = useCallback(
    (query) => {
      const q = query.trim();
      const applied = (searchParams.get('search') || '').trim();
      if (q === applied) return;

      if (isOnProducts) {
        setSearchParams(
          (prev) => {
            const next = new URLSearchParams(prev);
            if (q) next.set('search', q);
            else next.delete('search');
            next.delete('page');
            return next;
          },
          { replace: true }
        );
      } else if (q) {
        navigate(`/products?search=${encodeURIComponent(q)}`);
      }
    },
    [isOnProducts, navigate, searchParams, setSearchParams]
  );

  // Apply debounced query only after the user typed in the header
  useEffect(() => {
    if (!userTypingRef.current) return;
    userTypingRef.current = false;
    applySearch(debouncedSearch);
  }, [debouncedSearch, applySearch]);

  const handleSearchChange = (e) => {
    userTypingRef.current = true;
    setSearch(e.target.value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    userTypingRef.current = false;
    applySearch(search);
    setMenuOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="container-custom">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary-600">ShopVerse</span>
          </Link>

          <form onSubmit={handleSearchSubmit} className="hidden flex-1 max-w-xl md:flex">
            <div className="relative w-full">
              <FiSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={handleSearchChange}
                className="w-full rounded-full border border-gray-300 py-2 pl-10 pr-4 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                autoComplete="off"
              />
            </div>
          </form>

          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} className="text-sm font-medium text-gray-700 hover:text-primary-600">
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/wishlist" className="relative p-2 text-gray-600 hover:text-primary-600">
              <FiHeart className="h-5 w-5" />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link to="/cart" className="relative p-2 text-gray-600 hover:text-primary-600">
              <FiShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary-600 text-[10px] text-white">
                  {cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative group">
                <button type="button" className="flex items-center gap-2 rounded-lg p-2 hover:bg-gray-100">
                  <FiUser className="h-5 w-5" />
                  <span className="hidden text-sm font-medium lg:block">{user?.name?.split(' ')[0]}</span>
                </button>
                <div className="invisible absolute right-0 mt-1 w-48 rounded-lg border border-gray-200 bg-white py-1 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
                  <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-gray-50">Profile</Link>
                  <Link to="/orders" className="block px-4 py-2 text-sm hover:bg-gray-50">My Orders</Link>
                  {isAdmin && (
                    <Link to="/admin" className="block px-4 py-2 text-sm hover:bg-gray-50">Admin Dashboard</Link>
                  )}
                  <button type="button" onClick={logout} className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-gray-50">
                    <FiLogOut /> Logout
                  </button>
                </div>
              </div>
            ) : (
              <Link to="/login" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
                Login
              </Link>
            )}

            <button type="button" onClick={() => setMenuOpen(!menuOpen)} className="p-2 md:hidden">
              {menuOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-gray-200 py-4 md:hidden">
            <form onSubmit={handleSearchSubmit} className="mb-4">
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={handleSearchChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-2 text-sm"
                autoComplete="off"
              />
            </form>
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-sm font-medium text-gray-700"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
