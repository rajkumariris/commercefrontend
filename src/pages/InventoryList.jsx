import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  PlusCircle,
  Eye,
  Pencil,
  Copy,
  Trash2,
  Minus,
  Plus,
  Package,
} from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { PRODUCT_CATEGORIES } from '../data/mockProducts';
import ProductPreviewModal from '../components/ProductPreviewModal';

export default function InventoryList() {
  const {
    products,
    deleteProduct,
    duplicateProduct,
    toggleProductStatus,
    updateStock,
  } = useProducts();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fulfillmentFilter, setFulfillmentFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [previewProduct, setPreviewProduct] = useState(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (q) {
          const match =
            p.title.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            (p.brand || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
        if (statusFilter === 'Active' && p.status !== 'Active') return false;
        if (statusFilter === 'Draft' && p.status !== 'Draft') return false;
        if (statusFilter === 'OutOfStock' && Number(p.stock) > 0) return false;
        if (fulfillmentFilter !== 'All' && p.fulfillment !== fulfillmentFilter) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return Number(a.price) - Number(b.price);
        if (sortBy === 'price-desc') return Number(b.price) - Number(a.price);
        if (sortBy === 'stock-asc') return Number(a.stock) - Number(b.stock);
        if (sortBy === 'stock-desc') return Number(b.stock) - Number(a.stock);
        return new Date(b.createdAt) - new Date(a.createdAt);
      });
  }, [products, search, categoryFilter, statusFilter, fulfillmentFilter, sortBy]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Manage Inventory</h1>
          <p className="text-xs text-slate-500">
            Showing {filteredProducts.length} of {products.length} total listings
          </p>
        </div>
        <Link
          to="/seller/create"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#FF9900] px-4 py-2.5 text-sm font-bold text-[#131921] shadow-xs transition hover:bg-[#f3a847]"
        >
          <PlusCircle className="h-4 w-4" />
          Add a Product
        </Link>
      </div>

      {/* Filters Bar */}
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, SKU, or brand..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
        >
          <option value="All">All Categories</option>
          {PRODUCT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
          <option value="OutOfStock">Out of Stock</option>
        </select>

        <div className="flex gap-2">
          <select
            value={fulfillmentFilter}
            onChange={(e) => setFulfillmentFilter(e.target.value)}
            className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
          >
            <option value="All">FBA & FBM</option>
            <option value="FBA">FBA</option>
            <option value="FBM">FBM</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-1/2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm focus:border-[#FF9900] focus:outline-none"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low</option>
            <option value="price-desc">Price: High</option>
            <option value="stock-asc">Stock: Low</option>
            <option value="stock-desc">Stock: High</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <Package className="h-10 w-10 text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-700">No matching products found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search or filters, or create a new listing.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">SKU / Fulfillment</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Available Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map((item) => {
                  const stockNum = Number(item.stock);
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 max-w-xs">
                        <div className="flex items-center gap-3">
                          {item.imageUrl ? (
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-50"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400">
                              <Package className="h-5 w-5" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <Link
                              to={`/seller/edit/${item.id}`}
                              className="line-clamp-2 font-semibold text-slate-900 hover:text-sky-700"
                            >
                              {item.title}
                            </Link>
                            <div className="mt-0.5 text-xs text-slate-500">
                              {item.brand} · {item.category}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-mono text-xs font-medium text-slate-700">
                          {item.sku}
                        </div>
                        <span
                          className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            item.fulfillment === 'FBA'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {item.fulfillment}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-bold text-slate-900">
                          ${Number(item.price).toFixed(2)}
                        </div>
                        {item.mrp && Number(item.mrp) > Number(item.price) && (
                          <div className="text-xs text-slate-400 line-through">
                            ${Number(item.mrp).toFixed(2)}
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                          <button
                            type="button"
                            onClick={() => updateStock(item.id, stockNum - 1)}
                            disabled={stockNum <= 0}
                            className="p-1.5 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
                            title="Decrease stock"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span
                            className={`min-w-9 text-center text-xs font-bold ${
                              stockNum === 0
                                ? 'text-rose-600'
                                : stockNum <= 5
                                ? 'text-amber-600'
                                : 'text-slate-800'
                            }`}
                          >
                            {stockNum}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateStock(item.id, stockNum + 1)}
                            className="p-1.5 text-slate-500 hover:bg-slate-100"
                            title="Increase stock"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => toggleProductStatus(item.id)}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                            item.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                          }`}
                          title="Click to toggle Active / Draft"
                        >
                          {item.status}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setPreviewProduct(item)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            title="Preview customer listing"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <Link
                            to={`/seller/edit/${item.id}`}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-sky-50 hover:text-sky-700"
                            title="Edit product"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => duplicateProduct(item.id)}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                            title="Duplicate listing as Draft"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(
                                  `Delete "${item.title}" permanently from your catalog?`
                                )
                              ) {
                                deleteProduct(item.id);
                              }
                            }}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewProduct && (
        <ProductPreviewModal
          product={previewProduct}
          onClose={() => setPreviewProduct(null)}
        />
      )}
    </div>
  );
}
