'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Heart,
  Compass,
  Coins,
  Swords,
  Zap,
  Globe,
  ShieldCheck,
  Users,
  Sparkles,
  Trophy,
  ChevronDown,
  MessageSquare,
  ArrowRight,
  Calendar,
  X,
} from 'lucide-react';
import type {
  FeaturesConfig,
  StoreConfig,
  NewsPost,
  FaqItem,
} from '@/types';
import { useSite } from '@/components/providers/SiteProvider';
import { ProductCard } from '@/components/store/ProductCard';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Heart,
  Compass,
  Coins,
  Swords,
  Zap,
  Globe,
  ShieldCheck,
  Users,
  Sparkles,
  Trophy,
};

export function HomeSections({
  featuresConfig,
  storeConfig,
  newsPosts,
  faqItems,
}: {
  featuresConfig: FeaturesConfig;
  storeConfig: StoreConfig;
  newsPosts: NewsPost[];
  faqItems: FaqItem[];
}) {
  const { siteConfig } = useSite();
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    faqItems[0]?.id ?? null
  );
  const [activeNews, setActiveNews] = useState<NewsPost | null>(null);

  const enabledGameModes = [...featuresConfig.gameModes]
    .filter((g) => g.enabled)
    .sort((a, b) => a.order - b.order);

  const enabledFeatures = [...featuresConfig.serverFeatures]
    .filter((f) => f.enabled)
    .sort((a, b) => a.order - b.order);

  const publishedNews = [...newsPosts]
    .filter((n) => n.published)
    .sort((a, b) => a.order - b.order);

  const publishedFaqs = [...faqItems]
    .filter((f) => f.published)
    .sort((a, b) => a.order - b.order);

  const featuredProducts = storeConfig.products
    .filter((p) => p.available)
    .slice(0, 3);

  const sectionBlocks = [
    {
      key: 'gameModes',
      cfg: featuresConfig.sections.gameModes,
      render: () => (
        <section id="gamemodes" key="gamemodes" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-400">
              Choose Your Realm
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              {featuresConfig.sections.gameModes.title}
            </h2>
            {featuresConfig.sections.gameModes.subtitle && (
              <p className="mt-3 text-sm sm:text-base text-emerald-100/70">
                {featuresConfig.sections.gameModes.subtitle}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {enabledGameModes.map((mode, idx) => {
              const IconComp = ICON_MAP[mode.icon] || Compass;
              return (
                <motion.div
                  key={mode.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  className="group relative overflow-hidden rounded-2xl fantasy-panel hover:border-amber-400/50 transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-44 w-full overflow-hidden">
                    <Image
                      src={mode.imageUrl || '/images/hero-castle.jpg'}
                      alt={mode.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050e0a] via-[#050e0a]/40 to-transparent" />
                    {mode.badge && (
                      <span className="absolute top-3 right-3 rounded-full border border-amber-400/40 bg-black/75 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-300 backdrop-blur-md">
                        {mode.badge}
                      </span>
                    )}
                    <div className="absolute bottom-3 left-4 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-950/90 text-emerald-300 shadow-lg">
                      <IconComp className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <h3 className="font-display text-xl font-bold text-white group-hover:text-amber-300 transition-colors">
                      {mode.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-emerald-100/75 flex-1">
                      {mode.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      ),
    },
    {
      key: 'serverFeatures',
      cfg: featuresConfig.sections.serverFeatures,
      render: () => (
        <section id="features" key="features" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-300">
              Built for Excellence
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              {featuresConfig.sections.serverFeatures.title}
            </h2>
            {featuresConfig.sections.serverFeatures.subtitle && (
              <p className="mt-3 text-sm sm:text-base text-emerald-100/70">
                {featuresConfig.sections.serverFeatures.subtitle}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enabledFeatures.map((feat, idx) => {
              const IconComp = ICON_MAP[feat.icon] || ShieldCheck;
              return (
                <motion.div
                  key={feat.id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="rounded-2xl fantasy-panel p-6 hover:border-emerald-400/50 transition-all"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                    <IconComp className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-emerald-100/75">
                    {feat.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>
      ),
    },
    {
      key: 'storePreview',
      cfg: featuresConfig.sections.storePreview,
      render: () => (
        <section id="store-preview" key="store-preview" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-400">
                Discord-Verified Marketplace
              </p>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
                {featuresConfig.sections.storePreview.title}
              </h2>
              {featuresConfig.sections.storePreview.subtitle && (
                <p className="mt-2 text-sm sm:text-base text-emerald-100/70">
                  {featuresConfig.sections.storePreview.subtitle}
                </p>
              )}
            </div>
            <Link
              href="/store"
              className="inline-flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 px-5 py-3 text-xs font-bold uppercase tracking-wider text-amber-300 hover:bg-amber-500/20 transition-all self-start md:self-auto"
            >
              View All 9 Store Items <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredProducts.map((product) => {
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
        </section>
      ),
    },
    {
      key: 'news',
      cfg: featuresConfig.sections.news,
      render: () => (
        <section id="news" key="news" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-400">
              Realm Chronicles
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              {featuresConfig.sections.news.title}
            </h2>
            {featuresConfig.sections.news.subtitle && (
              <p className="mt-3 text-sm sm:text-base text-emerald-100/70">
                {featuresConfig.sections.news.subtitle}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {publishedNews.map((post) => (
              <article
                key={post.id}
                className="group rounded-2xl fantasy-panel overflow-hidden flex flex-col hover:border-emerald-400/50 transition-all"
              >
                {post.imageUrl && (
                  <div className="relative h-44 w-full overflow-hidden">
                    <Image
                      src={post.imageUrl}
                      alt={post.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#050e0a] to-transparent" />
                    <span className="absolute top-3 left-3 rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
                      {post.category}
                    </span>
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-1.5 text-xs text-emerald-300/70 mb-2">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(post.createdAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2 text-sm text-emerald-100/75 line-clamp-3 flex-1">
                    {post.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveNews(post)}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-amber-300 cursor-pointer"
                  >
                    Read Chronicle <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      ),
    },
    {
      key: 'faq',
      cfg: featuresConfig.sections.faq,
      render: () => (
        <section id="faq" key="faq" className="py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-amber-300">
              Adventurer Guide
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              {featuresConfig.sections.faq.title}
            </h2>
            {featuresConfig.sections.faq.subtitle && (
              <p className="mt-3 text-sm sm:text-base text-emerald-100/70">
                {featuresConfig.sections.faq.subtitle}
              </p>
            )}
          </div>

          <div className="space-y-3">
            {publishedFaqs.map((item) => {
              const isOpen = openFaqId === item.id;
              return (
                <div
                  key={item.id}
                  className="rounded-xl fantasy-panel overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left cursor-pointer"
                  >
                    <span className="font-display text-base font-semibold text-white">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-emerald-400 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-amber-300' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-emerald-500/15 px-6 py-4 text-sm leading-relaxed text-emerald-100/80">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ),
    },
    {
      key: 'community',
      cfg: featuresConfig.sections.community,
      render: () => (
        <section id="community" key="community" className="py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
          <div className="relative overflow-hidden rounded-3xl fantasy-panel gold-shimmer-border p-8 sm:p-14 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_30px_rgba(16,185,129,0.25)]">
              <MessageSquare className="h-8 w-8" />
            </div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-300">
              {siteConfig.discord.memberCountText}
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-5xl font-bold text-white">
              {featuresConfig.sections.community.title}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-emerald-100/80">
              {siteConfig.discord.supportMessage}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={siteConfig.discord.inviteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-8 py-4 text-sm font-bold tracking-wider text-black shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:from-emerald-400 hover:to-emerald-500 transition-all"
              >
                <MessageSquare className="h-5 w-5" />
                JOIN DISCORD SERVER
              </a>
              <a
                href={siteConfig.links.supportUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-amber-400/40 bg-amber-500/10 px-6 py-4 text-sm font-bold text-amber-200 hover:bg-amber-500/20 transition-all"
              >
                Open Support Ticket
              </a>
            </div>
          </div>
        </section>
      ),
    },
  ];

  const orderedSections = sectionBlocks
    .filter((s) => s.cfg.enabled)
    .sort((a, b) => a.cfg.order - b.cfg.order);

  return (
    <div className="relative z-10">
      {orderedSections.map((s) => s.render())}

      {/* News Article Reader Modal */}
      {activeNews && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-2xl rounded-2xl fantasy-panel gold-shimmer-border p-6 sm:p-8 max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setActiveNews(null)}
              aria-label="Close article"
              className="absolute right-4 top-4 rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <span className="inline-block rounded-full bg-emerald-500/20 border border-emerald-400/40 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              {activeNews.category}
            </span>
            <h3 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">
              {activeNews.title}
            </h3>
            <p className="mt-1 text-xs text-emerald-200/60">
              {new Date(activeNews.createdAt).toLocaleDateString('en-US', {
                dateStyle: 'long',
              })}
            </p>
            <div className="mt-5 space-y-3 text-sm sm:text-base leading-relaxed text-emerald-100/85">
              <p>{activeNews.summary}</p>
              <p>{activeNews.content}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
