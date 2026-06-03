import { Link } from 'react-router-dom';
import { FiShoppingBag, FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useCart } from '../context/CartContext';
import { formatPrice, getImageUrl, handleImageError } from '../utils/format';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Cart() {
  const { cart, loading, cartTotal, updateQuantity, removeItem } = useCart();
  const items = cart.items || [];

  if (loading) return <LoadingSpinner />;

  if (items.length === 0) {
    return (
      <div className="container-custom py-12">
        <EmptyState
          icon={FiShoppingBag}
          title="Your cart is empty"
          description="Looks like you haven't added anything yet."
          action={
            <Link to="/products">
              <Button>Start Shopping</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const shipping = cartTotal > 500 ? 0 : 49;
  const tax = Math.round(cartTotal * 0.05);
  const total = cartTotal + shipping + tax;

  return (
    <div className="container-custom py-8">
      <h1 className="text-2xl font-bold">Shopping Cart</h1>
      <p className="mt-1 text-sm text-gray-500">{items.length} item{items.length !== 1 ? 's' : ''}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item._id}
              className="flex gap-4 rounded-xl border border-gray-200 bg-white p-4"
            >
              <Link to={`/products/${item.product?._id}`} className="flex-shrink-0">
                <img
                  src={getImageUrl(item.product?.images?.[0])}
                  onError={handleImageError}
                  alt={item.product?.name}
                  className="h-24 w-24 rounded-lg object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col">
                <Link
                  to={`/products/${item.product?._id}`}
                  className="font-medium text-gray-900 hover:text-primary-600"
                >
                  {item.product?.name}
                </Link>
                <p className="mt-1 font-semibold text-primary-600">
                  {formatPrice(item.product?.price)}
                </p>
                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-lg border border-gray-300">
                    <button
                      onClick={() => updateQuantity(item._id, Math.max(1, item.quantity - 1))}
                      className="p-2 text-gray-600 hover:bg-gray-50"
                      disabled={item.quantity <= 1}
                    >
                      <FiMinus className="h-4 w-4" />
                    </button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <button
                      onClick={() =>
                        updateQuantity(
                          item._id,
                          Math.min(item.product?.stock || 99, item.quantity + 1)
                        )
                      }
                      className="p-2 text-gray-600 hover:bg-gray-50"
                    >
                      <FiPlus className="h-4 w-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item._id)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <FiTrash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
              <p className="hidden font-semibold sm:block">
                {formatPrice((item.product?.price || 0) * item.quantity)}
              </p>
            </div>
          ))}
        </div>

        <div className="h-fit rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span>{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Shipping</span>
              <span>{shipping === 0 ? 'Free' : formatPrice(shipping)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Tax (5%)</span>
              <span>{formatPrice(tax)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <span>Total</span>
              <span className="text-primary-600">{formatPrice(total)}</span>
            </div>
          </div>
          {cartTotal <= 500 && (
            <p className="mt-2 text-xs text-gray-500">Free shipping on orders above ₹500</p>
          )}
          <Link to="/checkout" className="mt-6 block">
            <Button className="w-full" size="lg">
              Proceed to Checkout
            </Button>
          </Link>
          <Link to="/products" className="mt-3 block text-center text-sm text-primary-600 hover:underline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
