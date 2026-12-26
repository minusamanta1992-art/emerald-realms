'use client';

import { useState, useMemo } from 'react';
import { Search, MessageSquare, Crown, Coins, KeyRound, Sparkles } from 'lucide-react';
import type { StoreConfig } from '@/types';
import { useSite } from '@/components/providers/SiteProvider';
import { ProductCard } from '@/components/store/ProductCard';

export function StoreClient({ storeConfig }: { storeConfig: StoreConfig }) {
  const { siteConfig } = useSite();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const enabledCategories = useMemo(
    () =>
      [...storeConfig.categories]
        .filter((c) => c.enabled)
        .sort((a, b) => a.order - b.order),
    [storeConfig.categories]
  );

  const filteredProducts = useMemo(() => {
    const enabledCatIds = new Set(enabledCategories.map((c) => c.id));
    return [...storeConfig.products]
      .filter((p) => enabledCatIds.has(p.categoryId))
      .filter((p) =>
        selectedCategory === 'all' ? true : p.categoryId === selectedCategory
      )
      .filter((p) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.order - b.order);
  }, [storeConfig.products, enabledCategories, selectedCategory, searchQuery]);

  const getCategoryIcon = (variant: string) => {
    switch (variant) {
      case 'ranks':
        return <Crown className="h-4 w-4" />;
      case 'coins':
        return <Coins className="h-4 w-4" />;
      case 'crates':
        return <KeyRound className="h-4 w-4" />;
      default:
        return <Sparkles className="h-4 w-4" />;
    }
  };

  return (
    <main className="relative z-10 pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.22em] text-amber-300">
          <MessageSquare className="h-3.5 w-3.5" /> Discord-Verified Store
        </span>
        <h1 className="mt-4 font-display text-4xl sm:text-5xl font-extrabold text-white">
          {siteConfig.serverName} Armory
        </h1>
        <p className="mt-3 text-sm sm:text-base text-emerald-100/75">
          Browse Ranks, Coin Packs, and Crate Keys. Click <strong>BUY NOW</strong> on any item to generate a verifiable invoice and complete your request in our Discord ticket channel.
        </p>
      </div>

      {/* Category Filter Tabs & Search */}
      <div className="mt-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.35)]'
                : 'border border-emerald-500/25 bg-emerald-950/40 text-emerald-200 hover:border-emerald-400/50'
            }`}
          >
            All Items ({storeConfig.products.length})
          </button>
          {enabledCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                selectedCategory === cat.id
                  ? 'bg-amber-400 text-black shadow-[0_0_20px_rgba(212,175,55,0.35)]'
                  : 'border border-emerald-500/25 bg-emerald-950/40 text-emerald-200 hover:border-amber-400/50'
              }`}
            >
              {getCategoryIcon(cat.styleVariant)}
              {cat.name}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-400/70" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search ranks, coins, keys..."
            className="w-full rounded-xl border border-emerald-500/25 bg-[#06110b] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-emerald-200/40 focus:border-amber-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="mt-12 rounded-2xl fantasy-panel p-12 text-center text-emerald-200/70">
          No store items match your current filter.
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => {
            const cat = storeConfig.categories.find(
              (c) => c.id === product.categoryId
            );
            return (
              <ProductCard
                key={product.id}
                product={product}
                category={cat}
                currencySymbol={storeConfig.currencySymbol}
              />
            );
          })}
        </div>
      )}
    </main>
  );
}
