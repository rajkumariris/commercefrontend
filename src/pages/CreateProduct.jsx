import { useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Sparkles,
  Plus,
  Trash2,
  Image as ImageIcon,
  CheckCircle2,
  Package,
  Upload,
  X,
} from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import {
  PRODUCT_CATEGORIES,
  PRODUCT_CONDITIONS,
  FULFILLMENT_TYPES,
  SAMPLE_IMAGES,
} from '../data/mockProducts';

const emptyForm = {
  title: '',
  brand: '',
  sku: '',
  category: PRODUCT_CATEGORIES[0],
  condition: PRODUCT_CONDITIONS[0],
  price: '',
  currency: 'USD',
  mrp: '',
  stock: '10',
  fulfillment: 'FBA',
  status: 'Active',
  imageUrl: '',
  bullets: ['', '', ''],
  description: '',
};

function generateSku(category) {
  const prefix = (category || 'PRD').slice(0, 3).toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `AMZ-${prefix}-${num}`;
}

function getInitialForm(existing) {
  if (existing) {
    return {
      title: existing.title || existing.name || '',
      brand: existing.brand || '',
      sku: existing.sku || '',
      category: existing.category || PRODUCT_CATEGORIES[0],
      condition: existing.condition || PRODUCT_CONDITIONS[0],
      price: String(existing.price ?? ''),
      currency: existing.currency || 'USD',
      mrp: existing.mrp ? String(existing.mrp) : '',
      stock: String(existing.stock ?? existing.stockQuantity ?? '0'),
      fulfillment: existing.fulfillment || 'FBA',
      status: existing.status || 'Active',
      imageUrl: existing.imageUrl || '',
      bullets:
        existing.bullets && existing.bullets.length > 0 ? existing.bullets : [''],
      description: existing.description || '',
    };
  }
  return { ...emptyForm, sku: generateSku(PRODUCT_CATEGORIES[0]) };
}

export default function CreateProduct() {
  const { id } = useParams();
  const { products } = useProducts();
  const existing = id ? products.find((p) => p.id === id) : null;

  return <CreateProductForm key={id || 'new'} id={id} existing={existing} />;
}

function CreateProductForm({ id, existing }) {
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { addProduct, updateProduct } = useProducts();

  const [form, setForm] = useState(() => getInitialForm(existing));
  const [errors, setErrors] = useState({});
  const [imageBroken, setImageBroken] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [imageMode, setImageMode] = useState('upload');
  const [selectedImageFile, setSelectedImageFile] = useState(null);
  const [localPreview, setLocalPreview] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadNotice, setUploadNotice] = useState('');
  const fileInputRef = useRef(null);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'imageUrl') {
      setImageBroken(false);
      setSelectedImageFile(null);
      setLocalPreview('');
      setUploadedFileName('');
      setUploadNotice('');
    }
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadNotice('Please select a valid image file (PNG, JPG, WebP, GIF).');
      return;
    }

    setUploadNotice('');
    setSelectedImageFile(file);
    setUploadedFileName(file.name);
    setImageBroken(false);

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLocalPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const clearSelectedImage = () => {
    setSelectedImageFile(null);
    setLocalPreview('');
    setUploadedFileName('');
    setUploadNotice('');
    setForm((prev) => ({ ...prev, imageUrl: '' }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleBulletChange = (index, value) => {
    setForm((prev) => {
      const next = [...prev.bullets];
      next[index] = value;
      return { ...prev, bullets: next };
    });
  };

  const addBullet = () => {
    if (form.bullets.length >= 5) return;
    setForm((prev) => ({ ...prev, bullets: [...prev.bullets, ''] }));
  };

  const removeBullet = (index) => {
    setForm((prev) => ({
      ...prev,
      bullets: prev.bullets.filter((_, idx) => idx !== index),
    }));
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedTitle = form.title.trim();
    const trimmedSku = form.sku.trim();

    if (!trimmedTitle || trimmedTitle.length < 2 || trimmedTitle.length > 200) {
      nextErrors.title = 'Product name must be between 2 and 200 characters';
    }
    if (!trimmedSku || trimmedSku.length < 2 || trimmedSku.length > 64) {
      nextErrors.sku = 'SKU must be between 2 and 64 characters';
    }
    if (!/^[A-Z]{3}$/.test(form.currency.trim().toUpperCase())) {
      nextErrors.currency = 'Currency must be a 3-letter ISO code (e.g. USD)';
    }

    const priceNum = Number(form.price);
    if (!form.price || Number.isNaN(priceNum) || priceNum < 0.01) {
      nextErrors.price = 'Price must be greater than zero (min 0.01)';
    }

    if (form.mrp) {
      const mrpNum = Number(form.mrp);
      if (Number.isNaN(mrpNum) || mrpNum < priceNum) {
        nextErrors.mrp = 'List price (MRP) must be ≥ selling price';
      }
    }

    const stockNum = Number(form.stock);
    if (form.stock === '' || Number.isNaN(stockNum) || stockNum < 0) {
      nextErrors.stock = 'Stock quantity must be zero or greater';
    }

    if (form.imageUrl.trim().length > 500) {
      nextErrors.imageUrl = 'Image URL must not exceed 500 characters';
    }
    if (form.description.trim().length > 2000) {
      nextErrors.description = 'Description must not exceed 2000 characters';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e, overrideStatus) => {
    e.preventDefault();
    setSubmitError('');
    if (!validate()) return;

    const payload = {
      name: form.title.trim(),
      title: form.title.trim(),
      brand: form.brand.trim() || 'Generic',
      sku: form.sku.trim().toUpperCase(),
      category: form.category,
      condition: form.condition,
      price: Number(Number(form.price).toFixed(2)),
      currency: form.currency.trim().toUpperCase(),
      mrp: form.mrp ? Number(Number(form.mrp).toFixed(2)) : null,
      stockQuantity: Math.floor(Number(form.stock)),
      stock: Math.floor(Number(form.stock)),
      fulfillment: form.fulfillment,
      status: overrideStatus || form.status,
      imageUrl: form.imageUrl.trim(),
      bullets: form.bullets.map((b) => b.trim()).filter(Boolean),
      description: form.description.trim(),
    };

    setIsSubmitting(true);
    try {
      if (isEdit) {
        await updateProduct(id, payload);
      } else {
        await addProduct(payload, selectedImageFile);
      }
      navigate('/seller/inventory');
    } catch (err) {
      setSubmitError(
        err.message || 'Failed to save product to backend (http://localhost:8080/api/v1/seller/products).'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const priceNum = Number(form.price || 0);
  const mrpNum = Number(form.mrp || 0);
  const discount =
    mrpNum > priceNum && priceNum > 0
      ? Math.round(((mrpNum - priceNum) / mrpNum) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/seller/inventory"
            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
            title="Back to inventory"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isEdit ? 'Edit Product Listing' : 'Add a New Product'}
            </h1>
            <p className="text-sm text-slate-500">
              Fill in product details below. Active listings appear in your catalog immediately.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form Column */}
        <form
          onSubmit={(e) => handleSubmit(e)}
          className="space-y-6 lg:col-span-2"
        >
          {/* Section 1: Vital Info */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              1. Product Identity
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="e.g., SoundCore Pro Wireless Noise-Canceling Headphones"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Brand Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.brand}
                  onChange={(e) => handleChange('brand', e.target.value)}
                  placeholder="e.g., SoundCore"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
                />
                {errors.brand && (
                  <p className="mt-1 text-xs text-rose-600">{errors.brand}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Seller SKU <span className="text-rose-500">*</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => handleChange('sku', e.target.value)}
                    placeholder="AMZ-ELC-1024"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm uppercase focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
                  />
                  <button
                    type="button"
                    onClick={() => handleChange('sku', generateSku(form.category))}
                    className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    title="Auto-generate SKU"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#FF9900]" />
                    Auto
                  </button>
                </div>
                {errors.sku && (
                  <p className="mt-1 text-xs text-rose-600">{errors.sku}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                >
                  {PRODUCT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Condition
                </label>
                <select
                  value={form.condition}
                  onChange={(e) => handleChange('condition', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                >
                  {PRODUCT_CONDITIONS.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Section 2: Pricing & Inventory */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              2. Offer, Pricing & Inventory
            </h2>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Selling Price <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.price}
                  onChange={(e) => handleChange('price', e.target.value)}
                  placeholder="99.99"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
                />
                {errors.price && (
                  <p className="mt-1 text-xs text-rose-600">{errors.price}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Currency <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.currency}
                  onChange={(e) => handleChange('currency', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
                {errors.currency && (
                  <p className="mt-1 text-xs text-rose-600">{errors.currency}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  List Price / MRP
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.mrp}
                  onChange={(e) => handleChange('mrp', e.target.value)}
                  placeholder="129.99"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
                />
                {errors.mrp && (
                  <p className="mt-1 text-xs text-rose-600">{errors.mrp}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Stock Quantity <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => handleChange('stock', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
                />
                {errors.stock && (
                  <p className="mt-1 text-xs text-rose-600">{errors.stock}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fulfillment Channel
                </label>
                <select
                  value={form.fulfillment}
                  onChange={(e) => handleChange('fulfillment', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                >
                  {FULFILLMENT_TYPES.map((f) => (
                    <option key={f.value} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Listing Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
                >
                  <option value="Active">Active (Publish to Storefront)</option>
                  <option value="Draft">Draft (Save privately)</option>
                </select>
              </div>
            </div>
          </section>

          {/* Section 3: Media & Description */}
          <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <h2 className="text-base font-bold text-slate-900 border-b border-slate-100 pb-3">
              3. Product Images & Details
            </h2>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-700">
                  Product Image
                </label>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setImageMode('upload')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      imageMode === 'upload'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Upload from Device
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageMode('url')}
                    className={`rounded-md px-2.5 py-1 transition ${
                      imageMode === 'url'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Image URL
                  </button>
                </div>
              </div>

              {imageMode === 'upload' ? (
                <div className="space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                    className="hidden"
                  />

                  {!localPreview && !form.imageUrl ? (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        handleFileSelect(e.dataTransfer.files?.[0]);
                      }}
                      className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center transition hover:border-[#FF9900] hover:bg-amber-50/40"
                    >
                      <Upload className="h-7 w-7 text-slate-400 mb-2" />
                      <span className="text-sm font-semibold text-slate-700">
                        Click to upload or drag & drop an image
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        PNG, JPG, WebP from your computer
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={localPreview || form.imageUrl}
                          alt="Selected preview"
                          className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 object-cover bg-white"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-slate-800">
                            {uploadedFileName || 'Uploaded Product Image'}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">
                            {selectedImageFile
                              ? `${(selectedImageFile.size / 1024).toFixed(1)} KB · Will upload with product`
                              : 'Ready to publish'}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          Change
                        </button>
                        <button
                          type="button"
                          onClick={clearSelectedImage}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                          title="Remove image"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}

                  {uploadNotice && (
                    <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      {uploadNotice}
                    </p>
                  )}
                </div>
              ) : (
                <>
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="url"
                      value={form.imageUrl}
                      onChange={(e) => handleChange('imageUrl', e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
                    />
                  </div>
                  {errors.imageUrl && (
                    <p className="mt-1 text-xs text-rose-600">{errors.imageUrl}</p>
                  )}

                  <div className="mt-2">
                    <span className="text-[11px] font-medium text-slate-500">
                      Quick sample images:
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {SAMPLE_IMAGES.map((sample) => (
                        <button
                          key={sample.label}
                          type="button"
                          onClick={() => handleChange('imageUrl', sample.url)}
                          className={`rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                            form.imageUrl === sample.url
                              ? 'border-[#FF9900] bg-amber-50 text-amber-900'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {sample.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-700">
                  Key Product Bullet Points (up to 5)
                </label>
                {form.bullets.length < 5 && (
                  <button
                    type="button"
                    onClick={addBullet}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-900"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add bullet
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {form.bullets.map((bullet, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={bullet}
                      onChange={(e) => handleBulletChange(idx, e.target.value)}
                      placeholder={`Feature highlight #${idx + 1}`}
                      className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-[#FF9900] focus:outline-none"
                    />
                    {form.bullets.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBullet(idx)}
                        className="rounded-lg border border-slate-200 px-2.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Remove bullet"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Product Description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Describe materials, dimensions, compatibility, and what's in the box..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none focus:ring-2 focus:ring-[#FF9900]/20"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-600">{errors.description}</p>
              )}
            </div>
          </section>

          {/* Submit Bar */}
          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {submitError}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border border-slate-200 bg-white px-6 py-4 shadow-xs">
            <Link
              to="/seller/inventory"
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            {!isEdit && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={(e) => handleSubmit(e, 'Draft')}
                className="rounded-lg border border-slate-300 bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-200 disabled:opacity-50"
              >
                {isSubmitting ? 'Saving...' : 'Save as Draft'}
              </button>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#FF9900] px-6 py-2.5 text-sm font-bold text-[#131921] shadow-xs transition hover:bg-[#f3a847] disabled:opacity-50"
            >
              {isSubmitting
                ? isEdit
                  ? 'Saving...'
                  : 'Publishing...'
                : isEdit
                ? 'Save Changes'
                : 'Publish Product'}
            </button>
          </div>
        </form>

        {/* Live Customer Card Preview */}
        <aside className="lg:col-span-1">
          <div className="sticky top-22 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Live Storefront Preview
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  form.status === 'Active'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {form.status}
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex h-52 items-center justify-center bg-slate-50 p-4">
                {(localPreview || form.imageUrl) && !imageBroken ? (
                  <img
                    src={localPreview || form.imageUrl}
                    alt={form.title || 'Preview'}
                    onError={() => setImageBroken(true)}
                    className="max-h-44 w-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center text-slate-400">
                    <Package className="h-10 w-10 mb-1.5" />
                    <span className="text-xs">Image preview appears here</span>
                  </div>
                )}
              </div>

              <div className="p-4 space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wide text-sky-700">
                  {form.brand || 'Brand Name'} · {form.category}
                </div>
                <h3 className="line-clamp-2 text-sm font-bold text-slate-900">
                  {form.title || 'Your product title will appear here'}
                </h3>

                <div className="flex items-baseline gap-2 pt-1">
                  <span className="text-xl font-extrabold text-slate-900">
                    ${priceNum > 0 ? priceNum.toFixed(2) : '0.00'}
                  </span>
                  {mrpNum > priceNum && priceNum > 0 && (
                    <>
                      <span className="text-xs text-slate-400 line-through">
                        ${mrpNum.toFixed(2)}
                      </span>
                      <span className="text-xs font-semibold text-rose-600">
                        -{discount}%
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center justify-between pt-1 text-xs">
                  {Number(form.stock) > 0 ? (
                    <span className="flex items-center gap-1 font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      In Stock ({form.stock})
                    </span>
                  ) : (
                    <span className="font-medium text-rose-600">Out of Stock</span>
                  )}

                  {form.fulfillment === 'FBA' && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                      Prime / FBA
                    </span>
                  )}
                </div>
              </div>
            </div>

            <p className="mt-3 text-[11px] text-slate-500">
              This is how customers will see your product card once the Customer Storefront is connected.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
