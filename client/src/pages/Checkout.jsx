import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FiCreditCard } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../services/orderService';
import { formatPrice, getImageUrl, handleImageError } from '../utils/format';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, cartTotal, refreshCart } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const items = cart.items || [];
  const shipping = cartTotal > 500 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.05);
  const total = cartTotal + shipping + tax;

  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || 'India',
    paymentMethod: 'cod',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    setLoading(true);
    try {
      const { data } = await createOrder({
        shippingAddress: {
          fullName: form.fullName,
          phone: form.phone,
          street: form.street,
          city: form.city,
          state: form.state,
          zipCode: form.zipCode,
          country: form.country,
        },
        paymentMethod: form.paymentMethod,
      });
      await refreshCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container-custom py-16 text-center">
        <p className="text-gray-500">Your cart is empty.</p>
        <Link to="/products" className="mt-4 inline-block text-primary-600 hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <h1 className="text-2xl font-bold">Checkout</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Shipping Address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                name="fullName"
                value={form.fullName}
                onChange={handleChange}
                required
                className="sm:col-span-2"
              />
              <Input
                label="Phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                required
              />
              <Input
                label="Street Address"
                name="street"
                value={form.street}
                onChange={handleChange}
                required
                className="sm:col-span-2"
              />
              <Input label="City" name="city" value={form.city} onChange={handleChange} required />
              <Input label="State" name="state" value={form.state} onChange={handleChange} required />
              <Input
                label="ZIP Code"
                name="zipCode"
                value={form.zipCode}
                onChange={handleChange}
                required
              />
              <Input
                label="Country"
                name="country"
                value={form.country}
                onChange={handleChange}
                required
              />
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-6">
            <h2 className="text-lg font-semibold">Payment Method</h2>
            <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-lg border-2 border-primary-600 bg-primary-50 p-4">
              <input
                type="radio"
                name="paymentMethod"
                value="cod"
                checked={form.paymentMethod === 'cod'}
                onChange={handleChange}
                className="text-primary-600"
              />
              <FiCreditCard className="h-6 w-6 text-primary-600" />
              <div>
                <p className="font-medium">Cash on Delivery (COD)</p>
                <p className="text-sm text-gray-500">Pay when your order arrives</p>
              </div>
            </label>
          </section>
        </div>

        <div className="h-fit rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <div className="mt-4 max-h-48 space-y-3 overflow-y-auto">
            {items.map((item) => (
              <div key={item._id} className="flex gap-3">
                <img
                  src={getImageUrl(item.product?.images?.[0])}
                  onError={handleImageError}
                  alt={item.product?.name}
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div className="flex-1 text-sm">
                  <p className="line-clamp-1 font-medium">{item.product?.name}</p>
                  <p className="text-gray-500">
                    {item.quantity} x {formatPrice(item.product?.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tax</span>
              <span>{formatPrice(tax)}</span>
            </div>
            <div className="flex justify-between text-base font-bold">
              <span>Total</span>
              <span className="text-primary-600">{formatPrice(total)}</span>
            </div>
          </div>
          <Button type="submit" loading={loading} className="mt-6 w-full" size="lg">
            Place Order
          </Button>
        </div>
      </form>
    </div>
  );
}
