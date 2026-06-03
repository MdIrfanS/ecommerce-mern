import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { FiUsers, FiPackage, FiShoppingBag, FiDollarSign } from 'react-icons/fi';
import { getDashboardStats } from '../../services/adminService';
import { formatPrice, formatDate } from '../../utils/format';
import { STATUS_COLORS } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const statCards = [
  { key: 'totalUsers', label: 'Total Users', icon: FiUsers, color: 'bg-blue-500' },
  { key: 'totalProducts', label: 'Products', icon: FiPackage, color: 'bg-green-500' },
  { key: 'totalOrders', label: 'Orders', icon: FiShoppingBag, color: 'bg-purple-500' },
  { key: 'revenue', label: 'Revenue', icon: FiDollarSign, color: 'bg-primary-600', format: true },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  const chartData =
    stats?.monthlyRevenue?.map((item) => ({
      month: item._id,
      revenue: item.revenue,
      orders: item.orders,
    })) || [];

  return (
    <div>
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-gray-500">Overview of your store performance</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ key, label, icon: Icon, color, format }) => (
          <div key={key} className="rounded-xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{label}</p>
                <p className="mt-1 text-2xl font-bold">
                  {format && key === 'revenue'
                    ? formatPrice(stats?.[key] || 0)
                    : stats?.[key] ?? 0}
                </p>
              </div>
              <div className={`rounded-lg p-3 text-white ${color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Pending Orders</p>
          <p className="text-2xl font-bold text-yellow-600">{stats?.pendingOrders ?? 0}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Delivered Orders</p>
          <p className="text-2xl font-bold text-green-600">{stats?.deliveredOrders ?? 0}</p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold">Monthly Revenue</h2>
        <p className="text-sm text-gray-500">Last 6 months</p>
        <div className="mt-4 h-72">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  formatter={(value) => [formatPrice(value), 'Revenue']}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Bar dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">
              No revenue data yet
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Recent Orders</h2>
          <Link to="/admin/orders" className="text-sm text-primary-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-3 pr-4">Order</th>
                <th className="pb-3 pr-4">Customer</th>
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Status</th>
                <th className="pb-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentOrders?.map((order) => (
                <tr key={order._id} className="border-b last:border-0">
                  <td className="py-3 pr-4 font-medium">#{order._id.slice(-8).toUpperCase()}</td>
                  <td className="py-3 pr-4">{order.user?.name || '—'}</td>
                  <td className="py-3 pr-4">{formatDate(order.createdAt)}</td>
                  <td className="py-3 pr-4">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        STATUS_COLORS[order.status] || 'bg-gray-100'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 font-medium">{formatPrice(order.totalPrice)}</td>
                </tr>
              ))}
              {!stats?.recentOrders?.length && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-400">
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
