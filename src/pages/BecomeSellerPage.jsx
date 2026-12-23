import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Store, CheckCircle2, Building2, Phone, FileText, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function BecomeSellerPage() {
  const { user, isSeller, becomeSeller } = useAuth();
  const navigate = useNavigate();

  const [storeName, setStoreName] = useState(user?.storeName || '');
  const [phone, setPhone] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [businessAddress, setBusinessAddress] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isSeller) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14 text-center">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 shadow-sm space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="text-xl font-bold text-slate-900">You are already a registered Seller</h1>
          <p className="text-sm text-slate-600">
            Your account ({user?.email}) has full access to Amazora Seller Central.
          </p>
          <Link
            to="/seller"
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF9900] px-5 py-2.5 text-sm font-bold text-[#131921] hover:bg-[#f3a847]"
          >
            Go to Seller Dashboard
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!storeName.trim()) {
      setError('Store / Business name is required.');
      return;
    }

    setIsSubmitting(true);
    try {
      await becomeSeller({
        storeName: storeName.trim(),
        phone: phone.trim() || undefined,
        gstNumber: gstNumber.trim() || undefined,
        businessAddress: businessAddress.trim() || undefined,
      });
      navigate('/seller', { replace: true });
    } catch (err) {
      setError(
        err.message || 'Could not complete seller registration. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg space-y-5">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-[#FF9900]">
            <Store className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-slate-900">
            Opt for Seller Registration
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Signed in as <span className="font-semibold text-slate-900">{user?.email || user?.name}</span>.
            Activate your seller account to create and list products.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
        >
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Store / Business Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="e.g., SoundCore Official Store"
                className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Business Phone
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 555 019 2834"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tax / GST ID (Optional)
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={gstNumber}
                  onChange={(e) => setGstNumber(e.target.value)}
                  placeholder="TAX-987654"
                  className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Business / Pickup Address (Optional)
            </label>
            <textarea
              rows={2}
              value={businessAddress}
              onChange={(e) => setBusinessAddress(e.target.value)}
              placeholder="Warehouse or business address"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#FF9900] py-2.5 text-sm font-bold text-[#131921] shadow-xs transition hover:bg-[#f3a847] disabled:opacity-50"
          >
            <Store className="h-4 w-4" />
            {isSubmitting ? 'Registering Seller...' : 'Complete Seller Registration'}
          </button>

          <div className="text-center">
            <Link to="/store" className="text-xs text-slate-500 hover:text-slate-800">
              Skip for now and browse Customer Storefront
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
