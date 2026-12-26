import type { NavigationConfig } from '@/types';

/**
 * ============================================================================
 * NAVIGATION CONFIGURATION
 * ============================================================================
 * Configure all top-level navigation links, their labels, order, and visibility.
 * Admin changes in `/admin` override these defaults in the database.
 */
export const defaultNavigationConfig: NavigationConfig = {
  showDiscordButton: true,
  discordButtonLabel: 'JOIN DISCORD',
  showCartInvoiceButton: true,
  items: [
    {
      id: 'home',
      label: 'Home',
      href: '/#home',
      enabled: true,
      order: 1,
    },
    {
      id: 'gamemodes',
      label: 'Game Modes',
      href: '/#gamemodes',
      enabled: true,
      order: 2,
    },
    {
      id: 'features',
      label: 'Features',
      href: '/#features',
      enabled: true,
      order: 3,
    },
    {
      id: 'store',
      label: 'Store',
      href: '/store',
      enabled: true,
      order: 4,
    },
    {
      id: 'news',
      label: 'News',
      href: '/#news',
      enabled: true,
      order: 5,
    },
    {
      id: 'faq',
      label: 'FAQ',
      href: '/#faq',
      enabled: true,
      order: 6,
    },
    {
      id: 'discord',
      label: 'Discord',
      href: '/#community',
      enabled: true,
      order: 7,
    },
  ],
};
