import { defaultSiteConfig } from '@/config/site.config';
import { defaultNavigationConfig } from '@/config/navigation.config';
import {
  defaultFeaturesConfig,
  defaultNewsPosts,
  defaultFaqItems,
} from '@/config/features.config';
import { defaultStoreConfig } from '@/config/store.config';
import {
  createServerSupabaseClient,
  isSupabaseServerConfigured,
} from '@/lib/supabase/server';
import type {
  SiteConfig,
  NavigationConfig,
  FeaturesConfig,
  StoreConfig,
  NewsPost,
  FaqItem,
  StoreCategory,
  StoreProduct,
} from '@/types';

function deepMerge<T extends Record<string, unknown>>(
  base: T,
  override: Partial<T> | null | undefined
): T {
  if (!override) return base;
  const result = { ...base } as Record<string, unknown>;
  for (const key of Object.keys(override)) {
    const val = (override as Record<string, unknown>)[key];
    const baseVal = result[key];
    if (
      val &&
      typeof val === 'object' &&
      !Array.isArray(val) &&
      baseVal &&
      typeof baseVal === 'object' &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMerge(
        baseVal as Record<string, unknown>,
        val as Record<string, unknown>
      );
    } else if (val !== undefined) {
      result[key] = val;
    }
  }
  return result as T;
}

export async function getSiteData(): Promise<{
  siteConfig: SiteConfig;
  navigationConfig: NavigationConfig;
  featuresConfig: FeaturesConfig;
  storeConfig: StoreConfig;
  newsPosts: NewsPost[];
  faqItems: FaqItem[];
}> {
  if (!isSupabaseServerConfigured()) {
    return {
      siteConfig: defaultSiteConfig,
      navigationConfig: defaultNavigationConfig,
      featuresConfig: defaultFeaturesConfig,
      storeConfig: defaultStoreConfig,
      newsPosts: defaultNewsPosts,
      faqItems: defaultFaqItems,
    };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      throw new Error('Supabase client unavailable');
    }

    const [
      settingsRes,
      categoriesRes,
      productsRes,
      newsRes,
      faqRes,
    ] = await Promise.all([
      supabase.from('site_settings').select('key, value'),
      supabase.from('categories').select('*').order('display_order', { ascending: true }),
      supabase.from('products').select('*').order('display_order', { ascending: true }),
      supabase.from('news_posts').select('*').order('display_order', { ascending: true }),
      supabase.from('faq_items').select('*').order('display_order', { ascending: true }),
    ]);

    const settingsMap = new Map<string, unknown>();
    for (const row of settingsRes.data || []) {
      settingsMap.set(row.key, row.value);
    }

    const siteConfig = deepMerge(
      defaultSiteConfig as unknown as Record<string, unknown>,
      settingsMap.get('site_config') as Partial<Record<string, unknown>>
    ) as unknown as SiteConfig;

    const navigationConfig = deepMerge(
      defaultNavigationConfig as unknown as Record<string, unknown>,
      settingsMap.get('navigation_config') as Partial<Record<string, unknown>>
    ) as unknown as NavigationConfig;

    const featuresConfig = deepMerge(
      defaultFeaturesConfig as unknown as Record<string, unknown>,
      settingsMap.get('features_config') as Partial<Record<string, unknown>>
    ) as unknown as FeaturesConfig;

    const categories: StoreCategory[] =
      categoriesRes.data && categoriesRes.data.length > 0
        ? categoriesRes.data.map((c) => ({
            id: c.id,
            slug: c.slug,
            name: c.name,
            description: c.description ?? '',
            imageUrl: c.image_url ?? '/images/rank-emblem.jpg',
            styleVariant: c.style_variant ?? 'ranks',
            order: c.display_order ?? 0,
            enabled: c.enabled ?? true,
          }))
        : defaultStoreConfig.categories;

    const products: StoreProduct[] =
      productsRes.data && productsRes.data.length > 0
        ? productsRes.data.map((p) => ({
            id: p.id,
            categoryId: p.category_id,
            slug: p.slug,
            name: p.name,
            description: p.description ?? '',
            price: Number(p.price),
            originalPrice: p.original_price ? Number(p.original_price) : null,
            currency: p.currency ?? 'USD',
            quantityLabel: p.quantity_label ?? '1x',
            badge: p.badge,
            imageUrl: p.image_url ?? '/images/rank-emblem.jpg',
            features: Array.isArray(p.features) ? p.features : [],
            available: p.available ?? true,
            order: p.display_order ?? 0,
          }))
        : defaultStoreConfig.products;

    const storeConfig: StoreConfig = {
      ...defaultStoreConfig,
      categories,
      products,
    };

    const newsPosts: NewsPost[] =
      newsRes.data && newsRes.data.length > 0
        ? newsRes.data.map((n) => ({
            id: n.id,
            title: n.title,
            summary: n.summary ?? '',
            content: n.content ?? '',
            category: n.category ?? 'Announcement',
            imageUrl: n.image_url,
            published: n.published ?? true,
            order: n.display_order ?? 0,
            createdAt: n.created_at,
          }))
        : defaultNewsPosts;

    const faqItems: FaqItem[] =
      faqRes.data && faqRes.data.length > 0
        ? faqRes.data.map((f) => ({
            id: f.id,
            question: f.question,
            answer: f.answer,
            category: f.category ?? 'General',
            published: f.published ?? true,
            order: f.display_order ?? 0,
          }))
        : defaultFaqItems;

    return {
      siteConfig,
      navigationConfig,
      featuresConfig,
      storeConfig,
      newsPosts,
      faqItems,
    };
  } catch {
    return {
      siteConfig: defaultSiteConfig,
      navigationConfig: defaultNavigationConfig,
      featuresConfig: defaultFeaturesConfig,
      storeConfig: defaultStoreConfig,
      newsPosts: defaultNewsPosts,
      faqItems: defaultFaqItems,
    };
  }
}
