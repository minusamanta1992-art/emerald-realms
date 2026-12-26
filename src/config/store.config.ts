import type { StoreConfig } from '@/types';

/**
 * ============================================================================
 * STORE CONFIGURATION
 * ============================================================================
 * Defines the 3 default store categories (RANKS, COINS, CRATE KEYS) and
 * 3 initial placeholder products per category (9 total).
 *
 * All product names, prices, original prices, badges, descriptions, features,
 * images, and availability are dynamically rendered and editable from `/admin`.
 */
export const defaultStoreConfig: StoreConfig = {
  currencySymbol: '$',
  currencyCode: 'USD',
  categories: [
    {
      id: 'cat-ranks',
      slug: 'ranks',
      name: 'RANKS',
      description: 'Prestigious realm ranks with custom emblems and status.',
      imageUrl: '/images/rank-emblem.jpg',
      styleVariant: 'ranks',
      order: 1,
      enabled: true,
    },
    {
      id: 'cat-coins',
      slug: 'coins',
      name: 'COINS',
      description: 'Network coin packs for in-game trading and cosmetics.',
      imageUrl: '/images/coin-pack.jpg',
      styleVariant: 'coins',
      order: 2,
      enabled: true,
    },
    {
      id: 'cat-crate-keys',
      slug: 'crate-keys',
      name: 'CRATE KEYS',
      description: 'Ancient keys that unlock treasure chests at spawn.',
      imageUrl: '/images/crate-key.jpg',
      styleVariant: 'crates',
      order: 3,
      enabled: true,
    },
  ],

  products: [
    // =========================================================================
    // CATEGORY 1: RANKS (3 Default Placeholders)
    // =========================================================================
    {
      id: 'prod-rank-1',
      categoryId: 'cat-ranks',
      slug: 'rank-1',
      name: 'Rank I',
      description:
        'Entry-tier realm rank placeholder. Customize perks, prefix, and pricing in the Admin Dashboard.',
      price: 9.99,
      originalPrice: 14.99,
      currency: 'USD',
      quantityLabel: 'Lifetime',
      badge: 'STARTER',
      imageUrl: '/images/rank-emblem.jpg',
      features: [
        'Editable perk placeholder 1',
        'Editable perk placeholder 2',
        'Editable perk placeholder 3',
      ],
      available: true,
      order: 1,
    },
    {
      id: 'prod-rank-2',
      categoryId: 'cat-ranks',
      slug: 'rank-2',
      name: 'Rank II',
      description:
        'Mid-tier realm rank placeholder. Customize perks, prefix, and pricing in the Admin Dashboard.',
      price: 19.99,
      originalPrice: 24.99,
      currency: 'USD',
      quantityLabel: 'Lifetime',
      badge: 'POPULAR',
      imageUrl: '/images/rank-emblem.jpg',
      features: [
        'Editable perk placeholder 1',
        'Editable perk placeholder 2',
        'Editable perk placeholder 3',
      ],
      available: true,
      order: 2,
    },
    {
      id: 'prod-rank-3',
      categoryId: 'cat-ranks',
      slug: 'rank-3',
      name: 'Rank III',
      description:
        'Top-tier realm rank placeholder. Customize perks, prefix, and pricing in the Admin Dashboard.',
      price: 39.99,
      originalPrice: 49.99,
      currency: 'USD',
      quantityLabel: 'Lifetime',
      badge: 'ROYAL',
      imageUrl: '/images/rank-emblem.jpg',
      features: [
        'Editable perk placeholder 1',
        'Editable perk placeholder 2',
        'Editable perk placeholder 3',
      ],
      available: true,
      order: 3,
    },

    // =========================================================================
    // CATEGORY 2: COINS (3 Default Placeholders)
    // =========================================================================
    {
      id: 'prod-coin-1',
      categoryId: 'cat-coins',
      slug: 'coin-pack-1',
      name: 'Coin Pack I',
      description:
        'Starter coin pack placeholder. Set exact coin quantity and pricing in the Admin Dashboard.',
      price: 4.99,
      originalPrice: 6.99,
      currency: 'USD',
      quantityLabel: 'Pack I',
      badge: 'STARTER',
      imageUrl: '/images/coin-pack.jpg',
      features: [
        'Configurable coin amount',
        'Editable pack description',
        'Discord ticket delivery',
      ],
      available: true,
      order: 1,
    },
    {
      id: 'prod-coin-2',
      categoryId: 'cat-coins',
      slug: 'coin-pack-2',
      name: 'Coin Pack II',
      description:
        'Standard coin pack placeholder. Set exact coin quantity and pricing in the Admin Dashboard.',
      price: 14.99,
      originalPrice: 19.99,
      currency: 'USD',
      quantityLabel: 'Pack II',
      badge: 'BEST VALUE',
      imageUrl: '/images/coin-pack.jpg',
      features: [
        'Configurable coin amount',
        'Editable pack description',
        'Discord ticket delivery',
      ],
      available: true,
      order: 2,
    },
    {
      id: 'prod-coin-3',
      categoryId: 'cat-coins',
      slug: 'coin-pack-3',
      name: 'Coin Pack III',
      description:
        'Vault coin pack placeholder. Set exact coin quantity and pricing in the Admin Dashboard.',
      price: 29.99,
      originalPrice: 39.99,
      currency: 'USD',
      quantityLabel: 'Pack III',
      badge: 'VAULT',
      imageUrl: '/images/coin-pack.jpg',
      features: [
        'Configurable coin amount',
        'Editable pack description',
        'Discord ticket delivery',
      ],
      available: true,
      order: 3,
    },

    // =========================================================================
    // CATEGORY 3: CRATE KEYS (3 Default Placeholders)
    // =========================================================================
    {
      id: 'prod-crate-1',
      categoryId: 'cat-crate-keys',
      slug: 'crate-key-1',
      name: 'Crate Key I',
      description:
        'Tier I crate key placeholder. Customize key name, quantity, and loot info in the Admin Dashboard.',
      price: 2.99,
      originalPrice: 3.99,
      currency: 'USD',
      quantityLabel: 'Key Tier I',
      badge: 'COMMON',
      imageUrl: '/images/crate-key.jpg',
      features: [
        'Configurable key quantity',
        'Editable crate description',
        'Discord ticket delivery',
      ],
      available: true,
      order: 1,
    },
    {
      id: 'prod-crate-2',
      categoryId: 'cat-crate-keys',
      slug: 'crate-key-2',
      name: 'Crate Key II',
      description:
        'Tier II crate key placeholder. Customize key name, quantity, and loot info in the Admin Dashboard.',
      price: 7.99,
      originalPrice: 9.99,
      currency: 'USD',
      quantityLabel: 'Key Tier II',
      badge: 'RARE',
      imageUrl: '/images/crate-key.jpg',
      features: [
        'Configurable key quantity',
        'Editable crate description',
        'Discord ticket delivery',
      ],
      available: true,
      order: 2,
    },
    {
      id: 'prod-crate-3',
      categoryId: 'cat-crate-keys',
      slug: 'crate-key-3',
      name: 'Crate Key III',
      description:
        'Tier III crate key placeholder. Customize key name, quantity, and loot info in the Admin Dashboard.',
      price: 15.99,
      originalPrice: 19.99,
      currency: 'USD',
      quantityLabel: 'Key Tier III',
      badge: 'MYTHIC',
      imageUrl: '/images/crate-key.jpg',
      features: [
        'Configurable key quantity',
        'Editable crate description',
        'Discord ticket delivery',
      ],
      available: true,
      order: 3,
    },
  ],
};
