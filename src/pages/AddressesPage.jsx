import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Plus,
  Phone,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { createAddress, fetchAddresses } from '../services/addressApi';

const emptyAddressForm = {
  fullName: '',
  phoneNumber: '',
  line1: '',
  line2: '',
  city: '',
  state: '',
  postalCode: '',
  countryCode: 'US',
  defaultAddress: false,
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAddressForm);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadAddresses = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const list = await fetchAddresses();
      setAddresses(list);
    } catch (err) {
      setError(err.message || 'Unable to load addresses.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formError) setFormError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const fullName = form.fullName.trim();
    const phoneNumber = form.phoneNumber.trim();
    const line1 = form.line1.trim();
    const line2 = form.line2.trim();
    const city = form.city.trim();
    const state = form.state.trim();
    const postalCode = form.postalCode.trim();
    const countryCode = form.countryCode.trim().toUpperCase();

    if (fullName.length < 2 || fullName.length > 150) {
      setFormError('Full name must be between 2 and 150 characters.');
      return;
    }
    if (phoneNumber.length < 6 || phoneNumber.length > 30) {
      setFormError('Phone number must be between 6 and 30 characters.');
      return;
    }
    if (line1.length < 3 || line1.length > 255) {
      setFormError('Address line 1 must be between 3 and 255 characters.');
      return;
    }
    if (line2.length > 255) {
      setFormError('Address line 2 must not exceed 255 characters.');
      return;
    }
    if (city.length < 2 || city.length > 100) {
      setFormError('City must be between 2 and 100 characters.');
      return;
    }
    if (state.length < 2 || state.length > 100) {
      setFormError('State must be between 2 and 100 characters.');
      return;
    }
    if (postalCode.length < 3 || postalCode.length > 20) {
      setFormError('Postal code must be between 3 and 20 characters.');
      return;
    }
    if (!/^[A-Za-z]{2}$/.test(countryCode)) {
      setFormError('Country code must be a 2-letter ISO code (e.g. US, IN).');
      return;
    }

    const payload = {
      fullName,
      phoneNumber,
      line1,
      line2: line2 || null,
      city,
      state,
      postalCode,
      countryCode,
      defaultAddress: Boolean(form.defaultAddress),
    };

    setIsSubmitting(true);
    try {
      const created = await createAddress(payload);
      if (created && typeof created === 'object') {
        setAddresses((prev) => [created, ...prev]);
      } else {
        await loadAddresses();
      }
      setForm(emptyAddressForm);
      setShowForm(false);
    } catch (err) {
      setFormError(err.message || 'Failed to save address.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Link
            to="/store"
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            title="Back to Storefront"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Your Delivery Addresses</h1>
            <p className="text-xs text-slate-500">
              Manage shipping addresses for faster Amazora checkout.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadAddresses}
            disabled={isLoading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF9900] px-4 py-2 text-xs font-bold text-[#131921] shadow-xs hover:bg-[#f3a847]"
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Add Address'}
          </button>
        </div>
      </div>

      {/* Add Address Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
            Add a New Delivery Address
          </h2>

          {formError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => handleChange('fullName', e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                required
                value={form.phoneNumber}
                onChange={(e) => handleChange('phoneNumber', e.target.value)}
                placeholder="+1 555 019 2834"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Address Line 1 (Street / House No.) <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.line1}
              onChange={(e) => handleChange('line1', e.target.value)}
              placeholder="221B Baker Street"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Address Line 2 (Apartment, Suite, Landmark)
            </label>
            <input
              type="text"
              value={form.line2}
              onChange={(e) => handleChange('line2', e.target.value)}
              placeholder="Apt 4B"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => handleChange('city', e.target.value)}
                placeholder="Seattle"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                State <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.state}
                onChange={(e) => handleChange('state', e.target.value)}
                placeholder="WA"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Postal Code <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.postalCode}
                onChange={(e) => handleChange('postalCode', e.target.value)}
                placeholder="98101"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Country Code (2-letter ISO) <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={2}
                value={form.countryCode}
                onChange={(e) => handleChange('countryCode', e.target.value)}
                placeholder="US"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-[#FF9900] focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.defaultAddress}
              onChange={(e) => handleChange('defaultAddress', e.target.checked)}
              className="h-4 w-4 accent-[#FF9900]"
            />
            Make this my default delivery address
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#FF9900] px-5 py-2 text-xs font-bold text-[#131921] hover:bg-[#f3a847] disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </form>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadAddresses}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Address List */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
            />
          ))}
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <MapPin className="mx-auto h-10 w-10 text-slate-300 mb-2" />
          <p className="text-sm font-semibold text-slate-700">No saved addresses yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Add a delivery address so you can select it during checkout.
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#FF9900] px-4 py-2 text-xs font-bold text-[#131921]"
          >
            <Plus className="h-4 w-4" />
            Add Your First Address
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((addr, idx) => (
            <div
              key={addr.id || idx}
              className={`rounded-xl border bg-white p-5 shadow-xs ${
                addr.isDefault || addr.default
                  ? 'border-[#FF9900] ring-1 ring-[#FF9900]/30'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#FF9900]" />
                  <h3 className="text-sm font-bold text-slate-900">
                    {addr.fullName || 'Delivery Address'}
                  </h3>
                </div>
                {(addr.defaultAddress || addr.isDefault || addr.default) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                    <CheckCircle2 className="h-3 w-3" />
                    Default
                  </span>
                )}
              </div>

              <div className="mt-2.5 space-y-0.5 text-xs text-slate-600">
                <p>{addr.line1 || addr.addressLine1 || addr.streetAddress}</p>
                {(addr.line2 || addr.addressLine2) && <p>{addr.line2 || addr.addressLine2}</p>}
                <p>
                  {addr.city}, {addr.state} {addr.postalCode || addr.zipCode}
                </p>
                <p className="font-medium text-slate-700">{addr.countryCode || addr.country}</p>
              </div>

              {(addr.phoneNumber || addr.phone) && (
                <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
                  <Phone className="h-3.5 w-3.5" />
                  {addr.phoneNumber || addr.phone}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
