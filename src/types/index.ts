export type MinecraftEdition = 'Java Edition' | 'Bedrock Edition';

export type InvoiceStatus =
  | 'Generated'
  | 'Awaiting Discord Support'
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Delivered';

export type ThemePreset = 'emerald' | 'obsidian-gold' | 'ancient-jade';

export type CategoryStyleVariant = 'ranks' | 'coins' | 'crates';

export interface SocialLink {
  id: string;
  label: string;
  url: string;
  icon: 'discord' | 'youtube' | 'support' | 'twitter' | 'tiktok' | 'globe';
  enabled: boolean;
}

export interface SiteConfig {
  serverName: string;
  websiteName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  faviconUrl: string;
  backgroundImageUrl: string;
  theme: {
    preset: ThemePreset;
    primaryColor: string;
    accentColor: string;
    backgroundColor: string;
    fontHeading: string;
    fontBody: string;
  };
  server: {
    javaIp: string;
    bedrockIp: string;
    bedrockPort: number;
    version: string;
    statusProviderEnabled: boolean;
  };
  discord: {
    inviteUrl: string;
    purchaseSupportUrl: string;
    memberCountText: string;
    purchaseInstructions: string;
    supportMessage: string;
    buttonText: string;
  };
  links: {
    supportUrl: string;
    youtubeUrl: string;
  };
  socialLinks: SocialLink[];
  hero: {
    badge: string;
    headline: string;
    subheadline: string;
    primaryCtaText: string;
    secondaryCtaText: string;
    discordCtaText: string;
  };
  footer: {
    description: string;
    copyrightText: string;
  };
  effects: {
    introEnabled: boolean;
    threeDEnabled: boolean;
    fogEnabled: boolean;
    particlesEnabled: boolean;
    lightningEnabled: boolean;
    mouseParallaxEnabled: boolean;
    customCursorEnabled: boolean;
  };
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  external?: boolean;
  enabled: boolean;
  isButton?: boolean;
  order: number;
}

export interface NavigationConfig {
  items: NavItem[];
  showDiscordButton: boolean;
  discordButtonLabel: string;
  showCartInvoiceButton: boolean;
}

export interface GameModeItem {
  id: string;
  title: string;
  description: string;
  badge: string;
  icon: string;
  imageUrl: string;
  enabled: boolean;
  order: number;
}

export interface ServerFeatureItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  enabled: boolean;
  order: number;
}

export interface SectionConfig {
  enabled: boolean;
  title: string;
  subtitle?: string;
  order: number;
}

export interface FeaturesConfig {
  sections: {
    hero: SectionConfig;
    gameModes: SectionConfig;
    serverFeatures: SectionConfig;
    storePreview: SectionConfig;
    news: SectionConfig;
    faq: SectionConfig;
    community: SectionConfig;
  };
  gameModes: GameModeItem[];
  serverFeatures: ServerFeatureItem[];
}

export interface StoreCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  styleVariant: CategoryStyleVariant;
  order: number;
  enabled: boolean;
}

export interface StoreProduct {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number | null;
  currency: string;
  quantityLabel: string;
  badge?: string | null;
  imageUrl: string;
  features: string[];
  available: boolean;
  order: number;
}

export interface StoreConfig {
  currencySymbol: string;
  currencyCode: string;
  categories: StoreCategory[];
  products: StoreProduct[];
}

export interface InvoiceRecord {
  id: string;
  invoiceCode: string;
  userId?: string | null;
  customerEmail?: string | null;
  minecraftUsername: string;
  edition: MinecraftEdition;
  productId: string;
  productName: string;
  productCategory: string;
  unitPrice: number;
  quantity: number;
  totalAmount: number;
  currency: string;
  status: InvoiceStatus;
  internalNotes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NewsPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  imageUrl?: string | null;
  published: boolean;
  order: number;
  createdAt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  published: boolean;
  order: number;
}

export interface UserProfile {
  id: string;
  email: string;
  minecraftUsername?: string | null;
  edition: MinecraftEdition;
  role: 'customer' | 'admin';
  createdAt: string;
}

export interface ServerStatusResponse {
  configured: boolean;
  online: boolean;
  playersOnline: number;
  playersMax: number;
  version: string;
  address: string;
  motd?: string;
  error?: string;
  checkedAt: string;
}
