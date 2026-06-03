import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import { FiGrid, FiPackage, FiShoppingBag, FiUsers, FiHome } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { to: '/admin', icon: FiGrid, label: 'Dashboard', end: true },
  { to: '/admin/products', icon: FiPackage, label: 'Products' },
  { to: '/admin/orders', icon: FiShoppingBag, label: 'Orders' },
  { to: '/admin/users', icon: FiUsers, label: 'Users' },
];

export default function AdminLayout() {
  const { isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;
  if (!isAdmin) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen bg-gray-100">
      <aside className="hidden w-64 flex-shrink-0 border-r border-gray-200 bg-white lg:block">
        <div className="flex h-16 items-center border-b px-6">
          <Link to="/admin" className="text-lg font-bold text-primary-600">Admin Panel</Link>
        </div>
        <nav className="space-y-1 p-4">
          {navItems.map(({ to, icon: Icon, label, end }) => {
            const active = end ? location.pathname === to : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                  active ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="h-5 w-5" />
                {label}
              </Link>
            );
          })}
          <Link to="/" className="mt-4 flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
            <FiHome className="h-5 w-5" /> Back to Store
          </Link>
        </nav>
      </aside>
      <div className="flex-1 overflow-auto">
        <div className="border-b bg-white px-6 py-4 lg:hidden">
          <h1 className="font-bold text-primary-600">Admin Panel</h1>
          <div className="mt-2 flex gap-2 overflow-x-auto">
            {navItems.map(({ to, label }) => (
              <Link key={to} to={to} className="whitespace-nowrap rounded-full bg-gray-100 px-3 py-1 text-xs">
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div className="p-6">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
