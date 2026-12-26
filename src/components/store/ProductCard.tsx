'use client';

import { useState } from 'react';
import { Eye, ShoppingBag, CheckCircle2, XCircle, X } from 'lucide-react';
import type { StoreCategory, StoreProduct } from '@/types';
import { Product3DShowcase } from '@/components/three/Product3DShowcase';
import { useSite } from '@/components/providers/SiteProvider';

export function ProductCard({
  product,
  category,
  currencySymbol = '$',
}: {
  product: StoreProduct;
  category?: StoreCategory;
  currencySymbol?: string;
}) {
  const { openInvoiceModal } = useSite();
  const [detailsOpen, setDetailsOpen] = useState(false);

  const hasDiscount =
    product.originalPrice != null && product.originalPrice > product.price;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.originalPrice! - product.price) / product.originalPrice!) * 100
      )
    : 0;

  const variant = category?.styleVariant ?? 'ranks';

  return (
    <>
      <div className="group relative flex flex-col rounded-2xl fantasy-panel p-5 hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-1">
        {/* Top Badges */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded-full border border-emerald-500/30 bg-emerald-950/70 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            {category?.name ?? 'STORE'}
          </span>
          <div className="flex items-center gap-1.5">
            {hasDiscount && (
              <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-black">
                -{discountPct}%
              </span>
            )}
            {product.badge && (
              <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                {product.badge}
              </span>
            )}
          </div>
        </div>

        {/* 3D Product Presentation */}
        <Product3DShowcase
          variant={variant}
          imageUrl={product.imageUrl}
          alt={product.name}
        />

        {/* Info */}
        <div className="mt-4 flex-1 flex flex-col">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
              {product.name}
            </h3>
            <span className="text-xs font-medium text-emerald-300/75 shrink-0">
              {product.quantityLabel}
            </span>
          </div>

          <p className="mt-2 text-sm text-emerald-100/75 line-clamp-2 flex-1">
            {product.description}
          </p>

          {/* Price & Availability */}
          <div className="mt-4 flex items-center justify-between border-t border-emerald-500/15 pt-4">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-extrabold text-amber-300">
                {currencySymbol}
                {product.price.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-emerald-200/50 line-through">
                  {currencySymbol}
                  {product.originalPrice!.toFixed(2)}
                </span>
              )}
            </div>

            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                product.available ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {product.available ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" /> Available
                </>
              ) : (
                <>
                  <XCircle className="h-3.5 w-3.5" /> Unavailable
                </>
              )}
            </span>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setDetailsOpen(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/50 py-2.5 text-xs font-bold uppercase tracking-wider text-emerald-100 hover:border-emerald-400 hover:bg-emerald-900/40 transition-colors cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" /> View Details
            </button>

            <button
              type="button"
              disabled={!product.available}
              onClick={() => openInvoiceModal(product)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer"
            >
              <ShoppingBag className="h-3.5 w-3.5" /> BUY NOW
            </button>
          </div>
        </div>
      </div>

      {/* Product Details Modal */}
      {detailsOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg rounded-2xl fantasy-panel gold-shimmer-border p-6 sm:p-8 max-h-[88vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setDetailsOpen(false)}
              aria-label="Close product details"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-950/80 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              {category?.name ?? 'STORE'} · {product.quantityLabel}
            </span>

            <h3 className="mt-2 font-display text-2xl font-bold text-white">
              {product.name}
            </h3>

            <div className="mt-4">
              <Product3DShowcase
                variant={variant}
                imageUrl={product.imageUrl}
                alt={product.name}
              />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-emerald-100/80">
              {product.description}
            </p>

            {product.features.length > 0 && (
              <div className="mt-5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5">
                  Included Features
                </h4>
                <ul className="space-y-2">
                  {product.features.map((feat, i) => (
                    <li
                      key={i}
                      className="flex items-center gap-2 text-sm text-emerald-100/85"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      {feat}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-emerald-500/20 pt-5">
              <div>
                <p className="text-xs text-emerald-200/60">Price</p>
                <p className="font-display text-2xl font-extrabold text-amber-300">
                  {currencySymbol}
                  {product.price.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                disabled={!product.available}
                onClick={() => {
                  setDetailsOpen(false);
                  openInvoiceModal(product);
                }}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-black hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" /> BUY NOW VIA DISCORD
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
