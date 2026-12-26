import type { SiteConfig } from '@/types';

/**
 * ============================================================================
 * CENTRAL WEBSITE CONFIGURATION
 * ============================================================================
 * Edit these values to customize your Minecraft network's default branding,
 * server IPs, Discord links, theme colors, and visual effects.
 *
 * NOTE: Changes made through the `/admin` dashboard are saved to the database
 * and automatically override these defaults so your edits survive redeployment.
 */
export const defaultSiteConfig: SiteConfig = {
  serverName: 'Emerald Realms',
  websiteName: 'Emerald Realms Network',
  tagline: 'Forge Your Legend in the Floating Citadel',
  description:
    'Enter a dark fantasy Minecraft network of floating emerald islands, ancient citadels, competitive Lifesteal SMP, and a thriving player-driven economy.',
  logoUrl: '/images/logo-emblem.jpg',
  faviconUrl: '/favicon.ico',
  backgroundImageUrl: '/images/hero-castle.jpg',

  theme: {
    preset: 'emerald',
    primaryColor: '#10b981', // Deep Emerald
    accentColor: '#d4af37', // Royal Gold
    backgroundColor: '#040a07', // Obsidian Forest Black
    fontHeading: 'Cinzel',
    fontBody: 'Plus Jakarta Sans',
  },

  server: {
    // Replace with your live Minecraft server address
    javaIp: 'play.emeraldrealms.net',
    bedrockIp: 'bedrock.emeraldrealms.net',
    bedrockPort: 19132,
    version: '1.21.4 (Java & Bedrock)',
    // Set to true to enable live server status queries via /api/server-status
    statusProviderEnabled: true,
  },

  discord: {
    // Replace with your permanent Discord invite URL
    inviteUrl: 'https://discord.gg/emeraldrealms',
    // Optional direct link to your #purchase-tickets channel
    purchaseSupportUrl: 'https://discord.gg/emeraldrealms',
    memberCountText: '12,400+ Adventurers',
    purchaseInstructions:
      'Open a #purchase-ticket in our Discord server and paste your copied invoice. A staff member will verify your request and deliver your items in-game.',
    supportMessage:
      'All store purchases are handled manually through our official Discord ticket system. Never share your password with anyone.',
    buttonText: 'PROCEED TO DISCORD',
  },

  links: {
    supportUrl: 'https://discord.gg/emeraldrealms',
    youtubeUrl: 'https://youtube.com/@emeraldrealms',
  },

  socialLinks: [
    {
      id: 'discord',
      label: 'Discord',
      url: 'https://discord.gg/emeraldrealms',
      icon: 'discord',
      enabled: true,
    },
    {
      id: 'youtube',
      label: 'YouTube',
      url: 'https://youtube.com/@emeraldrealms',
      icon: 'youtube',
      enabled: true,
    },
    {
      id: 'support',
      label: 'Support',
      url: 'https://discord.gg/emeraldrealms',
      icon: 'support',
      enabled: true,
    },
  ],

  hero: {
    badge: 'SEASON IV: EMERALD CITADEL',
    headline: 'EMERALD REALMS',
    subheadline:
      'Ascend to the floating citadel. Conquer Lifesteal SMP, build empires in Economy, and dominate the Practice arenas across Java & Bedrock.',
    primaryCtaText: 'Explore Store',
    secondaryCtaText: 'How to Join',
    discordCtaText: 'Join Discord',
  },

  footer: {
    description:
      'An atmospheric dark-fantasy Minecraft network built for survivalists, builders, and competitive duelists. Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.',
    copyrightText: '© 2026 Emerald Realms Network. All rights reserved.',
  },

  effects: {
    introEnabled: true,
    threeDEnabled: true,
    fogEnabled: true,
    particlesEnabled: true,
    lightningEnabled: true,
    mouseParallaxEnabled: true,
    customCursorEnabled: true,
  },
};
