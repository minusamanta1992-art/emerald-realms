'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  Receipt,
  Package,
  Settings,
  Sliders,
  Newspaper,
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Search,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react';
import type {
  SiteConfig,
  NavigationConfig,
  FeaturesConfig,
  StoreConfig,
  StoreProduct,
  StoreCategory,
  InvoiceRecord,
  InvoiceStatus,
  NewsPost,
  FaqItem,
} from '@/types';

type AdminTab = 'overview' | 'invoices' | 'store' | 'customization' | 'features' | 'content';

interface OverviewStats {
  totalProducts: number;
  totalCategories: number;
  totalInvoices: number;
  pendingInvoices: number;
  approvedInvoices: number;
  deliveredInvoices: number;
  totalCustomers: number;
}

interface ActivityLogRow {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  created_at: string;
}

export function AdminDashboardClient({
  initialSiteConfig,
  initialNavConfig,
  initialFeaturesConfig,
  initialStoreConfig,
  initialNews,
  initialFaq,
}: {
  initialSiteConfig: SiteConfig;
  initialNavConfig: NavigationConfig;
  initialFeaturesConfig: FeaturesConfig;
  initialStoreConfig: StoreConfig;
  initialNews: NewsPost[];
  initialFaq: FaqItem[];
}) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Overview state
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [activity, setActivity] = useState<ActivityLogRow[]>([]);

  // Invoices state
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [invSearch, setInvSearch] = useState('');
  const [invStatusFilter, setInvStatusFilter] = useState('');
  const [invCatFilter, setInvCatFilter] = useState('');

  // Store state
  const [categories, setCategories] = useState<StoreCategory[]>(initialStoreConfig.categories);
  const [products, setProducts] = useState<StoreProduct[]>(initialStoreConfig.products);
  const [editingProduct, setEditingProduct] = useState<Partial<StoreProduct> | null>(null);
  const [editingCategory, setEditingCategory] = useState<Partial<StoreCategory> | null>(null);

  // Config state
  const [siteCfg, setSiteCfg] = useState<SiteConfig>(initialSiteConfig);
  const [navCfg] = useState<NavigationConfig>(initialNavConfig);
  const [featuresCfg, setFeaturesCfg] = useState<FeaturesConfig>(initialFeaturesConfig);

  // News & FAQ state
  const [news, setNews] = useState<NewsPost[]>(initialNews);
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaq);
  const [editingNews, setEditingNews] = useState<Partial<NewsPost> | null>(null);
  const [editingFaq, setEditingFaq] = useState<Partial<FaqItem> | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadOverview = async () => {
    const res = await fetch('/api/admin/overview');
    if (res.ok) {
      const data = await res.json();
      setStats(data.stats);
      setActivity(data.recentActivity || []);
    }
  };

  const loadInvoices = async () => {
    const params = new URLSearchParams();
    if (invSearch) params.set('q', invSearch);
    if (invStatusFilter) params.set('status', invStatusFilter);
    if (invCatFilter) params.set('category', invCatFilter);
    const res = await fetch(`/api/admin/invoices?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setInvoices(data.invoices || []);
    }
  };

  useEffect(() => {
    loadOverview();
    loadInvoices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateInvoiceStatus = async (
    id: string,
    status: InvoiceStatus,
    internalNotes?: string | null
  ) => {
    setBusy(true);
    const res = await fetch('/api/admin/invoices', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status, internalNotes }),
    });
    setBusy(false);
    if (res.ok) {
      notify(`Invoice marked as ${status}`);
      loadInvoices();
      loadOverview();
    }
  };

  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    setBusy(true);
    const isNew = !editingProduct.id;
    const payload = {
      ...editingProduct,
      slug:
        editingProduct.slug ||
        (editingProduct.name || 'item')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-'),
      price: Number(editingProduct.price ?? 0),
      originalPrice: editingProduct.originalPrice
        ? Number(editingProduct.originalPrice)
        : null,
      order: Number(editingProduct.order ?? 0),
    };
    const res = await fetch('/api/admin/products', {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setBusy(false);
    if (res.ok) {
      const { product } = await res.json();
      const mapped: StoreProduct = {
        id: product.id,
        categoryId: product.category_id,
        slug: product.slug,
        name: product.name,
        description: product.description,
        price: Number(product.price),
        originalPrice: product.original_price ? Number(product.original_price) : null,
        currency: product.currency,
        quantityLabel: product.quantity_label,
        badge: product.badge,
        imageUrl: product.image_url,
        features: product.features || [],
        available: product.available,
        order: product.display_order,
      };
      setProducts((prev) =>
        isNew ? [...prev, mapped] : prev.map((p) => (p.id === mapped.id ? mapped : p))
      );
      setEditingProduct(null);
      notify(isNew ? 'Product created' : 'Product updated');
      loadOverview();
    }
  };

  const deleteProduct = async (id: string) => {
    const res = await fetch(`/api/admin/products?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
      notify('Product deleted');
      loadOverview();
    }
  };

  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setBusy(true);
    const isNew = !editingCategory.id;
    const payload = {
      ...editingCategory,
      slug:
        editingCategory.slug ||
        (editingCategory.name || 'cat')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-'),
      order: Number(editingCategory.order ?? 0),
    };
    const res = await fetch('/api/admin/categories', {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    setBusy(false);
    if (res.ok) {
      const { category } = await res.json();
      const mapped: StoreCategory = {
        id: category.id,
        slug: category.slug,
        name: category.name,
        description: category.description,
        imageUrl: category.image_url,
        styleVariant: category.style_variant,
        order: category.display_order,
        enabled: category.enabled,
      };
      setCategories((prev) =>
        isNew ? [...prev, mapped] : prev.map((c) => (c.id === mapped.id ? mapped : c))
      );
      setEditingCategory(null);
      notify(isNew ? 'Category created' : 'Category updated');
    }
  };

  const deleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
      setProducts((prev) => prev.filter((p) => p.categoryId !== id));
      notify('Category deleted');
    }
  };

  const saveSettings = async (
    key: 'site_config' | 'navigation_config' | 'features_config',
    value: unknown
  ) => {
    setBusy(true);
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
    setBusy(false);
    if (res.ok) {
      notify('Settings saved to database');
    }
  };

  const saveNewsItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNews) return;
    setBusy(true);
    const isNew = !editingNews.id;
    const res = await fetch('/api/admin/news', {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingNews),
    });
    setBusy(false);
    if (res.ok) {
      const { post } = await res.json();
      const mapped: NewsPost = {
        id: post.id,
        title: post.title,
        summary: post.summary,
        content: post.content,
        category: post.category,
        imageUrl: post.image_url,
        published: post.published,
        order: post.display_order,
        createdAt: post.created_at,
      };
      setNews((prev) =>
        isNew ? [...prev, mapped] : prev.map((n) => (n.id === mapped.id ? mapped : n))
      );
      setEditingNews(null);
      notify('News saved');
    }
  };

  const deleteNews = async (id: string) => {
    const res = await fetch(`/api/admin/news?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setNews((prev) => prev.filter((n) => n.id !== id));
      notify('News deleted');
    }
  };

  const saveFaqItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;
    setBusy(true);
    const isNew = !editingFaq.id;
    const res = await fetch('/api/admin/faq', {
      method: isNew ? 'POST' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingFaq),
    });
    setBusy(false);
    if (res.ok) {
      const { faq } = await res.json();
      const mapped: FaqItem = {
        id: faq.id,
        question: faq.question,
        answer: faq.answer,
        category: faq.category,
        published: faq.published,
        order: faq.display_order,
      };
      setFaqs((prev) =>
        isNew ? [...prev, mapped] : prev.map((f) => (f.id === mapped.id ? mapped : f))
      );
      setEditingFaq(null);
      notify('FAQ saved');
    }
  };

  const deleteFaq = async (id: string) => {
    const res = await fetch(`/api/admin/faq?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setFaqs((prev) => prev.filter((f) => f.id !== id));
      notify('FAQ deleted');
    }
  };

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'invoices', label: 'Invoices', icon: Receipt },
    { id: 'store', label: 'Products & Categories', icon: Package },
    { id: 'customization', label: 'Website & Discord', icon: Settings },
    { id: 'features', label: 'Sections & Features', icon: Sliders },
    { id: 'content', label: 'News & FAQ', icon: Newspaper },
  ];

  return (
    <div className="min-h-screen bg-[#040a07] text-white">
      {/* Top Bar */}
      <header className="border-b border-emerald-500/20 bg-[#06110b]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:text-amber-300"
            >
              <ArrowLeft className="h-4 w-4" /> Live Site
            </Link>
            <span className="text-emerald-500/30">|</span>
            <h1 className="font-display text-lg font-bold text-amber-300">
              {siteCfg.serverName} Admin
            </h1>
          </div>
          {toast && (
            <div className="rounded-lg border border-emerald-400/50 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200">
              {toast}
            </div>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:w-60 shrink-0 space-y-1.5">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  tab === t.id
                    ? 'bg-emerald-500 text-black shadow-md'
                    : 'text-emerald-100/75 hover:bg-emerald-500/10'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0">
          {/* 1. OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: 'Total Products', val: stats?.totalProducts ?? products.length },
                  { label: 'Categories', val: stats?.totalCategories ?? categories.length },
                  { label: 'Total Invoices', val: stats?.totalInvoices ?? 0 },
                  { label: 'Pending Requests', val: stats?.pendingInvoices ?? 0 },
                  { label: 'Approved', val: stats?.approvedInvoices ?? 0 },
                  { label: 'Delivered', val: stats?.deliveredInvoices ?? 0 },
                  { label: 'Customers', val: stats?.totalCustomers ?? 0 },
                ].map((card) => (
                  <div key={card.label} className="rounded-2xl fantasy-panel p-5">
                    <p className="text-[11px] uppercase tracking-wider text-emerald-300/70">
                      {card.label}
                    </p>
                    <p className="mt-1 font-display text-3xl font-extrabold text-amber-300">
                      {card.val}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl fantasy-panel p-6">
                <h2 className="font-display text-lg font-bold text-white mb-4">
                  Recent Admin Activity
                </h2>
                {activity.length === 0 ? (
                  <p className="text-sm text-emerald-200/60">No recorded activity yet.</p>
                ) : (
                  <div className="space-y-2">
                    {activity.map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between rounded-xl border border-emerald-500/15 bg-black/30 px-4 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-emerald-200">
                          {a.action} · <span className="text-amber-300">{a.entity_type}</span>{' '}
                          {a.entity_id ? `(${a.entity_id})` : ''}
                        </span>
                        <span className="text-emerald-200/50">
                          {new Date(a.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. INVOICES */}
          {tab === 'invoices' && (
            <div className="space-y-5">
              <div className="rounded-2xl fantasy-panel p-5 flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400/60" />
                  <input
                    type="text"
                    value={invSearch}
                    onChange={(e) => setInvSearch(e.target.value)}
                    placeholder="Search invoice ID, player, email..."
                    className="w-full rounded-xl border border-emerald-500/25 bg-black/50 pl-9 pr-3 py-2 text-sm text-white"
                  />
                </div>
                <select
                  value={invStatusFilter}
                  onChange={(e) => setInvStatusFilter(e.target.value)}
                  className="rounded-xl border border-emerald-500/25 bg-[#040a07] px-3 py-2 text-xs text-white"
                >
                  <option value="">All Statuses</option>
                  {['Generated', 'Awaiting Discord Support', 'Pending', 'Approved', 'Rejected', 'Delivered'].map(
                    (s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    )
                  )}
                </select>
                <select
                  value={invCatFilter}
                  onChange={(e) => setInvCatFilter(e.target.value)}
                  className="rounded-xl border border-emerald-500/25 bg-[#040a07] px-3 py-2 text-xs text-white"
                >
                  <option value="">All Categories</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={loadInvoices}
                  className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-black cursor-pointer"
                >
                  Filter
                </button>
              </div>

              <div className="space-y-3">
                {invoices.length === 0 ? (
                  <div className="rounded-2xl fantasy-panel p-8 text-center text-sm text-emerald-200/60">
                    No matching invoices found.
                  </div>
                ) : (
                  invoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-2xl fantasy-panel p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-code text-xs font-bold text-amber-300">
                            {inv.invoiceCode}
                          </span>
                          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                            {inv.status}
                          </span>
                          <span className="text-xs text-emerald-200/60">
                            {new Date(inv.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-white">
                          {inv.productName} ({inv.productCategory}) × {inv.quantity} — $
                          {inv.totalAmount.toFixed(2)}
                        </p>
                        <p className="text-xs text-emerald-200/75">
                          IGN: <strong>{inv.minecraftUsername}</strong> ({inv.edition})
                          {inv.customerEmail ? ` · ${inv.customerEmail}` : ' · Guest'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateInvoiceStatus(inv.id, 'Approved', inv.internalNotes)}
                          className="flex items-center gap-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateInvoiceStatus(inv.id, 'Delivered', inv.internalNotes)}
                          className="rounded-lg bg-amber-400/20 border border-amber-400/40 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-400/30 cursor-pointer"
                        >
                          Mark Delivered
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => updateInvoiceStatus(inv.id, 'Rejected', inv.internalNotes)}
                          className="flex items-center gap-1 rounded-lg bg-rose-500/20 border border-rose-400/40 px-3 py-1.5 text-xs font-bold text-rose-200 hover:bg-rose-500/30 cursor-pointer"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 3. PRODUCTS & CATEGORIES */}
          {tab === 'store' && (
            <div className="space-y-8">
              {/* Categories */}
              <div className="rounded-2xl fantasy-panel p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-bold text-white">Categories</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingCategory({
                        name: '',
                        slug: '',
                        description: '',
                        imageUrl: '/images/rank-emblem.jpg',
                        styleVariant: 'ranks',
                        order: categories.length + 1,
                        enabled: true,
                      })
                    }
                    className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-black cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add Category
                  </button>
                </div>

                {editingCategory && (
                  <form
                    onSubmit={saveCategory}
                    className="mb-5 rounded-xl border border-amber-400/30 bg-black/50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <input
                      required
                      placeholder="Category Name"
                      value={editingCategory.name || ''}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, name: e.target.value })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <select
                      value={editingCategory.styleVariant || 'ranks'}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          styleVariant: e.target.value as 'ranks' | 'coins' | 'crates',
                        })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    >
                      <option value="ranks">Ranks 3D Style</option>
                      <option value="coins">Coins 3D Style</option>
                      <option value="crates">Crate Keys 3D Style</option>
                    </select>
                    <input
                      placeholder="Image URL"
                      value={editingCategory.imageUrl || ''}
                      onChange={(e) =>
                        setEditingCategory({ ...editingCategory, imageUrl: e.target.value })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      placeholder="Display Order"
                      value={editingCategory.order ?? 1}
                      onChange={(e) =>
                        setEditingCategory({
                          ...editingCategory,
                          order: Number(e.target.value),
                        })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <div className="sm:col-span-2 flex gap-2">
                      <button
                        type="submit"
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-black cursor-pointer"
                      >
                        Save Category
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCategory(null)}
                        className="rounded-lg border border-emerald-500/30 px-4 py-2 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-xl border border-emerald-500/20 bg-black/40 p-4 flex items-center justify-between"
                    >
                      <div>
                        <p className="font-bold text-white">{cat.name}</p>
                        <p className="text-xs text-emerald-300/70">
                          {cat.styleVariant} · Order {cat.order}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingCategory(cat)}
                          className="text-xs text-amber-300 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          className="text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Products */}
              <div className="rounded-2xl fantasy-panel p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-bold text-white">Products</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        categoryId: categories[0]?.id || 'cat-ranks',
                        name: '',
                        description: '',
                        price: 9.99,
                        originalPrice: 14.99,
                        quantityLabel: '1x',
                        badge: 'NEW',
                        imageUrl: '/images/rank-emblem.jpg',
                        features: ['Editable perk 1', 'Editable perk 2'],
                        available: true,
                        order: products.length + 1,
                      })
                    }
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-black cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add Product
                  </button>
                </div>

                {editingProduct && (
                  <form
                    onSubmit={saveProduct}
                    className="mb-6 rounded-xl border border-emerald-400/35 bg-black/55 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <input
                      required
                      placeholder="Product Name"
                      value={editingProduct.name || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, name: e.target.value })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <select
                      value={editingProduct.categoryId || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, categoryId: e.target.value })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="Price"
                      value={editingProduct.price ?? 0}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: Number(e.target.value),
                        })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Original Price (optional)"
                      value={editingProduct.originalPrice ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          originalPrice: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <input
                      placeholder="Badge (e.g., POPULAR)"
                      value={editingProduct.badge || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, badge: e.target.value })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <input
                      placeholder="Quantity Label (e.g., Lifetime)"
                      value={editingProduct.quantityLabel || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          quantityLabel: e.target.value,
                        })
                      }
                      className="rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <input
                      placeholder="Image URL"
                      value={editingProduct.imageUrl || ''}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, imageUrl: e.target.value })
                      }
                      className="sm:col-span-2 rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <textarea
                      placeholder="Description"
                      value={editingProduct.description || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          description: e.target.value,
                        })
                      }
                      className="sm:col-span-2 rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <label className="flex items-center gap-2 text-xs text-emerald-200">
                      <input
                        type="checkbox"
                        checked={editingProduct.available ?? true}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            available: e.target.checked,
                          })
                        }
                      />
                      Available in Store
                    </label>
                    <div className="sm:col-span-2 flex gap-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-black cursor-pointer"
                      >
                        Save Product
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(null)}
                        className="rounded-lg border border-emerald-500/30 px-4 py-2 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5">
                  {products.map((prod) => (
                    <div
                      key={prod.id}
                      className="rounded-xl border border-emerald-500/20 bg-black/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <p className="font-bold text-white">
                          {prod.name}{' '}
                          <span className="text-xs font-normal text-amber-300">
                            (${prod.price.toFixed(2)})
                          </span>
                        </p>
                        <p className="text-xs text-emerald-200/60">
                          {categories.find((c) => c.id === prod.categoryId)?.name} ·{' '}
                          {prod.available ? 'Available' : 'Unavailable'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(prod)}
                          className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(prod.id)}
                          className="text-rose-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. WEBSITE & DISCORD CUSTOMIZATION */}
          {tab === 'customization' && (
            <div className="rounded-2xl fantasy-panel p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">
                  Website, Server & Discord Configuration
                </h2>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => saveSettings('site_config', siteCfg)}
                  className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold uppercase text-black cursor-pointer"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save All Settings
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs text-emerald-300 mb-1">Server Name</label>
                  <input
                    value={siteCfg.serverName}
                    onChange={(e) => setSiteCfg({ ...siteCfg, serverName: e.target.value })}
                    className="w-full rounded-lg border border-emerald-500/30 bg-black/50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-emerald-300 mb-1">Website Title</label>
                  <input
                    value={siteCfg.websiteName}
                    onChange={(e) => setSiteCfg({ ...siteCfg, websiteName: e.target.value })}
                    className="w-full rounded-lg border border-emerald-500/30 bg-black/50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-emerald-300 mb-1">Java IP</label>
                  <input
                    value={siteCfg.server.javaIp}
                    onChange={(e) =>
                      setSiteCfg({
                        ...siteCfg,
                        server: { ...siteCfg.server, javaIp: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-emerald-500/30 bg-black/50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-emerald-300 mb-1">Bedrock IP</label>
                  <input
                    value={siteCfg.server.bedrockIp}
                    onChange={(e) =>
                      setSiteCfg({
                        ...siteCfg,
                        server: { ...siteCfg.server, bedrockIp: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-emerald-500/30 bg-black/50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-amber-300 mb-1">Discord Invite URL</label>
                  <input
                    value={siteCfg.discord.inviteUrl}
                    onChange={(e) =>
                      setSiteCfg({
                        ...siteCfg,
                        discord: { ...siteCfg.discord, inviteUrl: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-emerald-500/30 bg-black/50 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs text-amber-300 mb-1">Discord Button Text</label>
                  <input
                    value={siteCfg.discord.buttonText}
                    onChange={(e) =>
                      setSiteCfg({
                        ...siteCfg,
                        discord: { ...siteCfg.discord, buttonText: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-emerald-500/30 bg-black/50 px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-amber-300 mb-1">
                    Purchase Ticket Instructions
                  </label>
                  <textarea
                    rows={2}
                    value={siteCfg.discord.purchaseInstructions}
                    onChange={(e) =>
                      setSiteCfg({
                        ...siteCfg,
                        discord: { ...siteCfg.discord, purchaseInstructions: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-emerald-500/30 bg-black/50 px-3 py-2"
                  />
                </div>
              </div>
            </div>
          )}

          {/* 5. SECTIONS & FEATURES */}
          {tab === 'features' && (
            <div className="rounded-2xl fantasy-panel p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-white">
                  Homepage Sections & Feature Toggles
                </h2>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => saveSettings('features_config', featuresCfg)}
                  className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold uppercase text-black cursor-pointer"
                >
                  <Save className="h-4 w-4" /> Save Visibility
                </button>
              </div>

              <div className="space-y-3">
                {Object.entries(featuresCfg.sections).map(([key, sec]) => (
                  <div
                    key={key}
                    className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-black/40 p-4"
                  >
                    <div>
                      <p className="font-bold text-white">{sec.title}</p>
                      <p className="text-xs text-emerald-200/60">Section ID: {key}</p>
                    </div>
                    <label className="flex items-center gap-2 text-xs font-bold text-emerald-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sec.enabled}
                        onChange={(e) =>
                          setFeaturesCfg({
                            ...featuresCfg,
                            sections: {
                              ...featuresCfg.sections,
                              [key]: { ...sec, enabled: e.target.checked },
                            },
                          })
                        }
                      />
                      Enabled
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 6. NEWS & FAQ */}
          {tab === 'content' && (
            <div className="space-y-8">
              <div className="rounded-2xl fantasy-panel p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-bold text-white">
                    News & Announcements
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingNews({
                        title: '',
                        summary: '',
                        content: '',
                        category: 'Announcement',
                        published: true,
                        order: news.length + 1,
                      })
                    }
                    className="flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-black cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add News
                  </button>
                </div>

                {editingNews && (
                  <form
                    onSubmit={saveNewsItem}
                    className="mb-4 rounded-xl border border-emerald-500/30 bg-black/50 p-4 space-y-3"
                  >
                    <input
                      required
                      placeholder="Headline"
                      value={editingNews.title || ''}
                      onChange={(e) =>
                        setEditingNews({ ...editingNews, title: e.target.value })
                      }
                      className="w-full rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <input
                      placeholder="Summary"
                      value={editingNews.summary || ''}
                      onChange={(e) =>
                        setEditingNews({ ...editingNews, summary: e.target.value })
                      }
                      className="w-full rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <textarea
                      placeholder="Full Content"
                      value={editingNews.content || ''}
                      onChange={(e) =>
                        setEditingNews({ ...editingNews, content: e.target.value })
                      }
                      className="w-full rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-black cursor-pointer"
                      >
                        Save Post
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingNews(null)}
                        className="rounded-lg border border-emerald-500/30 px-4 py-2 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5">
                  {news.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-black/40 p-4"
                    >
                      <div>
                        <p className="font-bold text-white">{n.title}</p>
                        <p className="text-xs text-emerald-200/60">{n.category}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setEditingNews(n)}
                          className="text-xs text-amber-300 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteNews(n.id)}
                          className="text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl fantasy-panel p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl font-bold text-white">FAQ Entries</h2>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingFaq({
                        question: '',
                        answer: '',
                        category: 'General',
                        published: true,
                        order: faqs.length + 1,
                      })
                    }
                    className="flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-bold text-black cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Add FAQ
                  </button>
                </div>

                {editingFaq && (
                  <form
                    onSubmit={saveFaqItem}
                    className="mb-4 rounded-xl border border-amber-400/30 bg-black/50 p-4 space-y-3"
                  >
                    <input
                      required
                      placeholder="Question"
                      value={editingFaq.question || ''}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, question: e.target.value })
                      }
                      className="w-full rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <textarea
                      required
                      placeholder="Answer"
                      value={editingFaq.answer || ''}
                      onChange={(e) =>
                        setEditingFaq({ ...editingFaq, answer: e.target.value })
                      }
                      className="w-full rounded-lg border border-emerald-500/30 bg-black px-3 py-2 text-sm"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="rounded-lg bg-emerald-500 px-4 py-2 text-xs font-bold text-black cursor-pointer"
                      >
                        Save FAQ
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFaq(null)}
                        className="rounded-lg border border-emerald-500/30 px-4 py-2 text-xs cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5">
                  {faqs.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between rounded-xl border border-emerald-500/20 bg-black/40 p-4"
                    >
                      <p className="font-semibold text-white text-sm">{f.question}</p>
                      <div className="flex items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingFaq(f)}
                          className="text-xs text-amber-300 cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteFaq(f.id)}
                          className="text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
