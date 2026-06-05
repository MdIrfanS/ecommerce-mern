import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/productService';
import { getCategories } from '../../services/categoryService';
import { formatPrice, getImageUrl, handleImageError } from '../../utils/format';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const looksLikeDirectImage = (url) =>
  /\.(jpe?g|png|gif|webp|avif|svg)(\?|$)/i.test(url) ||
  /cdn\.dummyjson\.com|images\.unsplash\.com|covers\.openlibrary\.org|placehold\.co/i.test(url);

const emptyForm = {
  name: '',
  description: '',
  price: '',
  comparePrice: '',
  category: '',
  brand: '',
  stock: '',
  featured: false,
  images: '',
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    try {
      const { data } = await getProducts({ limit: 100 });
      setProducts(data.data);
    } catch {
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    getCategories()
      .then((res) => setCategories(res.data.data))
      .catch(console.error);
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      comparePrice: product.comparePrice || '',
      category: product.category?._id || product.category || '',
      brand: product.brand || '',
      stock: product.stock,
      featured: product.featured || false,
      images: (product.images || []).join('\n'),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        comparePrice: Number(form.comparePrice) || 0,
        category: form.category,
        brand: form.brand,
        stock: Number(form.stock),
        featured: form.featured,
        images: form.images
          ? form.images.split('\n').map((s) => s.trim()).filter(Boolean)
          : [],
      };

      if (editing) {
        await updateProduct(editing._id, payload);
        toast.success('Product updated');
      } else {
        await createProduct(payload);
        toast.success('Product created');
      }
      closeModal();
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    }
  };

  const imagePreviewUrls = form.images
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="mt-1 text-sm text-gray-500">{products.length} products</p>
        </div>
        <Button onClick={openAdd}>
          <FiPlus /> Add Product
        </Button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-gray-500">
              <th className="p-4">Name</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Featured</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product._id} className="border-b last:border-0">
                <td className="p-4 font-medium">{product.name}</td>
                <td className="p-4">{product.category?.name || '—'}</td>
                <td className="p-4">{formatPrice(product.price)}</td>
                <td className="p-4">{product.stock}</td>
                <td className="p-4">{product.featured ? 'Yes' : 'No'}</td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(product)}
                      className="rounded-lg p-2 text-primary-600 hover:bg-primary-50"
                    >
                      <FiEdit2 />
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editing ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={closeModal} className="rounded-lg p-2 hover:bg-gray-100">
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <Input label="Name" name="name" value={form.name} onChange={handleChange} required />
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Price" name="price" type="number" value={form.price} onChange={handleChange} required />
                <Input label="Compare Price" name="comparePrice" type="number" value={form.comparePrice} onChange={handleChange} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Brand" name="brand" value={form.brand} onChange={handleChange} />
                <Input label="Stock" name="stock" type="number" value={form.stock} onChange={handleChange} required />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">
                  Image URLs (one per line)
                </label>
                <textarea
                  name="images"
                  value={form.images}
                  onChange={handleChange}
                  rows={3}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-mono"
                  placeholder={'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp\nhttps://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600'}
                />
                <p className="mt-1.5 text-xs text-gray-500">
                  Use a <strong>direct image link</strong> (ends in .jpg, .png, .webp). Product or Amazon page URLs will not display.
                  Right‑click an image online → &quot;Copy image address&quot;, or use sites like Unsplash / DummyJSON CDN.
                </p>
                {imagePreviewUrls.length > 0 && (
                  <div className="mt-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
                    <p className="mb-2 text-xs font-medium text-gray-600">Preview</p>
                    <div className="flex flex-wrap gap-3">
                      {imagePreviewUrls.map((url, i) => (
                        <div key={`${url}-${i}`} className="text-center">
                          <div className="h-20 w-20 overflow-hidden rounded-lg border border-gray-200 bg-white">
                            <img
                              src={getImageUrl(url)}
                              alt={`Preview ${i + 1}`}
                              onError={handleImageError}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          {!looksLikeDirectImage(url) && (
                            <p className="mt-1 max-w-[5rem] text-[10px] leading-tight text-amber-700">
                              May not load — use image file URL
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="featured"
                  checked={form.featured}
                  onChange={handleChange}
                  className="rounded text-primary-600"
                />
                <span className="text-sm font-medium">Featured product</span>
              </label>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" onClick={closeModal} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" loading={saving} className="flex-1">
                  {editing ? 'Update' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
