import type { FeaturesConfig, NewsPost, FaqItem } from '@/types';

/**
 * ============================================================================
 * FEATURES & HOMEPAGE SECTIONS CONFIGURATION
 * ============================================================================
 * Toggle any homepage section on/off (`enabled: true | false`), customize titles,
 * reorder sections, and configure Game Modes and Server Features without touching
 * React components.
 */
export const defaultFeaturesConfig: FeaturesConfig = {
  sections: {
    hero: {
      enabled: true,
      title: 'Hero Citadel',
      order: 1,
    },
    gameModes: {
      enabled: true,
      title: 'Realms & Game Modes',
      subtitle: 'Choose your path across four handcrafted realms',
      order: 2,
    },
    serverFeatures: {
      enabled: true,
      title: 'Why Emerald Realms',
      subtitle: 'Engineered for zero-lag battles and fair progression',
      order: 3,
    },
    storePreview: {
      enabled: true,
      title: 'Royal Armory & Store',
      subtitle: 'Ranks, Coin Packs, and Crate Keys fulfilled via Discord',
      order: 4,
    },
    news: {
      enabled: true,
      title: 'Chronicles & Announcements',
      subtitle: 'Latest patch notes, seasonal resets, and realm events',
      order: 5,
    },
    faq: {
      enabled: true,
      title: 'Frequently Asked Questions',
      subtitle: 'Everything you need to know before entering the realm',
      order: 6,
    },
    community: {
      enabled: true,
      title: 'Join the Citadel Community',
      subtitle: 'Connect with thousands of players, open tickets, and claim giveaways',
      order: 7,
    },
  },

  gameModes: [
    {
      id: 'lifesteal-smp',
      title: 'Lifesteal SMP',
      description:
        'High-stakes survival where every PvP elimination steals a permanent heart. Form alliances, raid obsidian bases, and survive the night.',
      badge: 'MOST POPULAR',
      icon: 'Heart',
      imageUrl: '/images/hero-castle.jpg',
      enabled: true,
      order: 1,
    },
    {
      id: 'smp',
      title: 'Classic SMP',
      description:
        'Peaceful land-claiming, custom biomes, player towns, and seasonal quests designed for builders and explorers.',
      badge: 'CROSSPLAY',
      icon: 'Compass',
      imageUrl: '/images/hero-castle.jpg',
      enabled: true,
      order: 2,
    },
    {
      id: 'economy',
      title: 'Economy Realm',
      description:
        'Player-driven auction house, emerald trading guilds, custom minions, and balanced progression with zero pay-to-win inflation.',
      badge: 'NEW SEASON',
      icon: 'Coins',
      imageUrl: '/images/coin-pack.jpg',
      enabled: true,
      order: 3,
    },
    {
      id: 'ffa-practice',
      title: 'FFA & Practice',
      description:
        'Competitive 1v1 duels, ranked Elo ladders, crystal PvP, and instant-respawn FFA arenas with sub-20ms hit registration.',
      badge: 'COMPETITIVE',
      icon: 'Swords',
      imageUrl: '/images/rank-emblem.jpg',
      enabled: true,
      order: 4,
    },
  ],

  serverFeatures: [
    {
      id: 'fast-stable',
      title: 'Fast & Stable Servers',
      description:
        'Dedicated Ryzen 9 bare-metal nodes with NVMe storage and automated DDoS mitigation for rock-solid 20 TPS.',
      icon: 'Zap',
      enabled: true,
      order: 1,
    },
    {
      id: 'crossplay',
      title: 'Java & Bedrock Compatibility',
      description:
        'Seamless cross-platform play across PC, Console, and Mobile with synchronized inventories and friend lists.',
      icon: 'Globe',
      enabled: true,
      order: 2,
    },
    {
      id: 'fair-gameplay',
      title: 'Fair Gameplay',
      description:
        'Custom-tuned anti-cheat, transparent rules, and balanced progression so skill and strategy always win.',
      icon: 'ShieldCheck',
      enabled: true,
      order: 3,
    },
    {
      id: 'active-staff',
      title: 'Active Staff',
      description:
        '24/7 moderation across both in-game realms and Discord support tickets with rapid response times.',
      icon: 'Users',
      enabled: true,
      order: 4,
    },
    {
      id: 'regular-updates',
      title: 'Regular Updates',
      description:
        'Bi-weekly content drops, custom bosses, seasonal cosmetics, and community-voted balance patches.',
      icon: 'Sparkles',
      enabled: true,
      order: 5,
    },
    {
      id: 'community-events',
      title: 'Community Events',
      description:
        'Weekly castle sieges, build competitions, tournament brackets, and Discord drop parties.',
      icon: 'Trophy',
      enabled: true,
      order: 6,
    },
  ],
};

export const defaultNewsPosts: NewsPost[] = [
  {
    id: 'news-1',
    title: 'Season IV: The Emerald Citadel Has Awakened',
    summary:
      'Explore the newly rebuilt floating spawn citadel, updated Lifesteal heart mechanics, and fresh Economy leaderboards.',
    content:
      'Season IV introduces an all-new floating citadel hub, custom emerald crystal caves, and cross-realm leaderboards. Join on Java or Bedrock to claim your launch rewards.',
    category: 'Major Update',
    imageUrl: '/images/hero-castle.jpg',
    published: true,
    order: 1,
    createdAt: '2026-12-20T12:00:00Z',
  },
  {
    id: 'news-2',
    title: 'Discord-Verified Store & Ticket Fulfillment Live',
    summary:
      'Generate instant purchase invoices directly on the website and complete your order safely with staff in Discord.',
    content:
      'Our store now generates verifiable purchase request invoices that copy directly to your clipboard for seamless Discord ticket verification.',
    category: 'Store',
    imageUrl: '/images/crate-key.jpg',
    published: true,
    order: 2,
    createdAt: '2026-12-18T12:00:00Z',
  },
  {
    id: 'news-3',
    title: 'Weekend Crystal & Sword Practice Tournament',
    summary:
      'Compete in our 64-player single-elimination bracket this Saturday for exclusive titles and crate keys.',
    content:
      'Sign-ups are open in our Discord events channel. Both Java and Bedrock duelists are welcome to compete in separate or unified brackets.',
    category: 'Event',
    imageUrl: '/images/rank-emblem.jpg',
    published: true,
    order: 3,
    createdAt: '2026-12-15T12:00:00Z',
  },
];

export const defaultFaqItems: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How do I join Emerald Realms on Java or Bedrock?',
    answer:
      'On Java Edition, add the server IP shown in the Hero section and connect on 1.21+. On Bedrock Edition (Console, Mobile, Windows), enter the Bedrock IP and port 19132.',
    category: 'Getting Started',
    published: true,
    order: 1,
  },
  {
    id: 'faq-2',
    question: 'How does the Discord-based store purchase flow work?',
    answer:
      'Click BUY NOW on any Rank, Coin Pack, or Crate Key, enter your Minecraft username and edition, and click PROCEED TO DISCORD. Your invoice is automatically copied to your clipboard—simply open a purchase ticket in Discord and paste it.',
    category: 'Store & Invoices',
    published: true,
    order: 2,
  },
  {
    id: 'faq-3',
    question: 'Do I need an account to generate a store invoice?',
    answer:
      'No! Guest purchases work with just your Minecraft username and edition. Creating a free account lets you track your invoice history and status updates anytime.',
    category: 'Store & Invoices',
    published: true,
    order: 3,
  },
  {
    id: 'faq-4',
    question: 'Are ranks and items delivered automatically?',
    answer:
      'No automatic payment or automated delivery occurs on the website. All invoices are purchase requests reviewed and fulfilled by verified staff in our official Discord server.',
    category: 'Store & Invoices',
    published: true,
    order: 4,
  },
];
