import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiChevronLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { getOrder } from '../services/orderService';
import { formatPrice, formatDate, getImageUrl, handleImageError } from '../utils/format';
import { STATUS_COLORS } from '../utils/constants';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getOrder(id)
      .then((res) => setOrder(res.data.data))
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!order) {
    return (
      <div className="container-custom py-16 text-center">
        <p className="text-gray-500">Order not found.</p>
        <Link to="/orders" className="mt-4 inline-block text-primary-600 hover:underline">
          Back to orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <Link to="/orders" className="mb-6 inline-flex items-center gap-1 text-sm text-primary-600 hover:underline">
        <FiChevronLeft /> Back to Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            Order #{order._id.slice(-8).toUpperCase()}
          </h1>
          <p className="mt-1 text-sm text-gray-500">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <span
          className={`rounded-full px-4 py-1.5 text-sm font-medium ${
            STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-800'
          }`}
        >
          {order.status}
        </span>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-semibold">Order Items</h2>
            <div className="mt-4 space-y-4">
              {order.orderItems?.map((item, idx) => (
                <div key={idx} className="flex gap-4">
                  <img
                    src={getImageUrl(item.image)}
                    onError={handleImageError}
                    alt={item.name}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{item.name}</p>
                    <p className="text-sm text-gray-500">
                      {item.quantity} x {formatPrice(item.price)}
                    </p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.price * item.quantity)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-semibold">Shipping Address</h2>
            <div className="mt-3 text-sm text-gray-600">
              <p className="font-medium text-gray-900">{order.shippingAddress?.fullName}</p>
              <p>{order.shippingAddress?.street}</p>
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.state}{' '}
                {order.shippingAddress?.zipCode}
              </p>
              <p>{order.shippingAddress?.country}</p>
              <p className="mt-1">Phone: {order.shippingAddress?.phone}</p>
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-semibold">Payment</h2>
            <p className="mt-2 text-sm capitalize text-gray-600">
              {order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod}
            </p>
            <p className="text-sm text-gray-500">Status: {order.paymentStatus}</p>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="font-semibold">Summary</h2>
            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Items</span>
                <span>{formatPrice(order.itemsPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                <span>{formatPrice(order.shippingPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Tax</span>
                <span>{formatPrice(order.taxPrice)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 font-bold">
                <span>Total</span>
                <span className="text-primary-600">{formatPrice(order.totalPrice)}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
