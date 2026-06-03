import { useState } from 'react';
import toast from 'react-hot-toast';
import { FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { updateProfile } from '../services/authService';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    street: user?.address?.street || '',
    city: user?.address?.city || '',
    state: user?.address?.state || '',
    zipCode: user?.address?.zipCode || '',
    country: user?.address?.country || 'India',
    password: '',
    confirmPassword: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password && form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password && form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name,
        phone: form.phone,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          zipCode: form.zipCode,
          country: form.country,
        },
      };
      if (form.password) payload.password = form.password;

      const { data } = await updateProfile(payload);
      updateUser({ ...user, ...data.data });
      toast.success('Profile updated successfully');
      setForm((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-custom py-8">
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-4">
          <div className="rounded-full bg-primary-100 p-4 text-primary-600">
            <FiUser className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">My Profile</h1>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6 rounded-xl border border-gray-200 bg-white p-6">
          <h2 className="font-semibold">Personal Information</h2>
          <Input label="Full Name" name="name" value={form.name} onChange={handleChange} required />
          <Input label="Phone" name="phone" type="tel" value={form.phone} onChange={handleChange} />

          <h2 className="font-semibold">Address</h2>
          <Input label="Street" name="street" value={form.street} onChange={handleChange} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="City" name="city" value={form.city} onChange={handleChange} />
            <Input label="State" name="state" value={form.state} onChange={handleChange} />
            <Input label="ZIP Code" name="zipCode" value={form.zipCode} onChange={handleChange} />
            <Input label="Country" name="country" value={form.country} onChange={handleChange} />
          </div>

          <h2 className="font-semibold">Change Password</h2>
          <p className="text-sm text-gray-500">Leave blank to keep current password</p>
          <Input
            label="New Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
          />
          <Input
            label="Confirm Password"
            name="confirmPassword"
            type="password"
            value={form.confirmPassword}
            onChange={handleChange}
          />

          <Button type="submit" loading={loading}>
            Save Changes
          </Button>
        </form>
      </div>
    </div>
  );
}
