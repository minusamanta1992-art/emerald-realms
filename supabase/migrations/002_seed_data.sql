-- ============================================================================
-- EMERALD REALMS NETWORK - SEED DATA (3 Categories, 9 Products, News, FAQ)
-- ============================================================================

INSERT INTO public.categories (id, slug, name, description, image_url, style_variant, display_order, enabled)
VALUES
  ('cat-ranks', 'ranks', 'RANKS', 'Prestigious realm ranks with custom emblems and status.', '/images/rank-emblem.jpg', 'ranks', 1, TRUE),
  ('cat-coins', 'coins', 'COINS', 'Network coin packs for in-game trading and cosmetics.', '/images/coin-pack.jpg', 'coins', 2, TRUE),
  ('cat-crate-keys', 'crate-keys', 'CRATE KEYS', 'Ancient keys that unlock treasure chests at spawn.', '/images/crate-key.jpg', 'crates', 3, TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.products (id, category_id, slug, name, description, price, original_price, currency, quantity_label, badge, image_url, features, available, display_order)
VALUES
  ('prod-rank-1', 'cat-ranks', 'rank-1', 'Rank I', 'Entry-tier realm rank placeholder. Customize perks, prefix, and pricing in the Admin Dashboard.', 9.99, 14.99, 'USD', 'Lifetime', 'STARTER', '/images/rank-emblem.jpg', '["Editable perk placeholder 1", "Editable perk placeholder 2", "Editable perk placeholder 3"]'::jsonb, TRUE, 1),
  ('prod-rank-2', 'cat-ranks', 'rank-2', 'Rank II', 'Mid-tier realm rank placeholder. Customize perks, prefix, and pricing in the Admin Dashboard.', 19.99, 24.99, 'USD', 'Lifetime', 'POPULAR', '/images/rank-emblem.jpg', '["Editable perk placeholder 1", "Editable perk placeholder 2", "Editable perk placeholder 3"]'::jsonb, TRUE, 2),
  ('prod-rank-3', 'cat-ranks', 'rank-3', 'Rank III', 'Top-tier realm rank placeholder. Customize perks, prefix, and pricing in the Admin Dashboard.', 39.99, 49.99, 'USD', 'Lifetime', 'ROYAL', '/images/rank-emblem.jpg', '["Editable perk placeholder 1", "Editable perk placeholder 2", "Editable perk placeholder 3"]'::jsonb, TRUE, 3),

  ('prod-coin-1', 'cat-coins', 'coin-pack-1', 'Coin Pack I', 'Starter coin pack placeholder. Set exact coin quantity and pricing in the Admin Dashboard.', 4.99, 6.99, 'USD', 'Pack I', 'STARTER', '/images/coin-pack.jpg', '["Configurable coin amount", "Editable pack description", "Discord ticket delivery"]'::jsonb, TRUE, 1),
  ('prod-coin-2', 'cat-coins', 'coin-pack-2', 'Coin Pack II', 'Standard coin pack placeholder. Set exact coin quantity and pricing in the Admin Dashboard.', 14.99, 19.99, 'USD', 'Pack II', 'BEST VALUE', '/images/coin-pack.jpg', '["Configurable coin amount", "Editable pack description", "Discord ticket delivery"]'::jsonb, TRUE, 2),
  ('prod-coin-3', 'cat-coins', 'coin-pack-3', 'Coin Pack III', 'Vault coin pack placeholder. Set exact coin quantity and pricing in the Admin Dashboard.', 29.99, 39.99, 'USD', 'Pack III', 'VAULT', '/images/coin-pack.jpg', '["Configurable coin amount", "Editable pack description", "Discord ticket delivery"]'::jsonb, TRUE, 3),

  ('prod-crate-1', 'cat-crate-keys', 'crate-key-1', 'Crate Key I', 'Tier I crate key placeholder. Customize key name, quantity, and loot info in the Admin Dashboard.', 2.99, 3.99, 'USD', 'Key Tier I', 'COMMON', '/images/crate-key.jpg', '["Configurable key quantity", "Editable crate description", "Discord ticket delivery"]'::jsonb, TRUE, 1),
  ('prod-crate-2', 'cat-crate-keys', 'crate-key-2', 'Crate Key II', 'Tier II crate key placeholder. Customize key name, quantity, and loot info in the Admin Dashboard.', 7.99, 9.99, 'USD', 'Key Tier II', 'RARE', '/images/crate-key.jpg', '["Configurable key quantity", "Editable crate description", "Discord ticket delivery"]'::jsonb, TRUE, 2),
  ('prod-crate-3', 'cat-crate-keys', 'crate-key-3', 'Crate Key III', 'Tier III crate key placeholder. Customize key name, quantity, and loot info in the Admin Dashboard.', 15.99, 19.99, 'USD', 'Key Tier III', 'MYTHIC', '/images/crate-key.jpg', '["Configurable key quantity", "Editable crate description", "Discord ticket delivery"]'::jsonb, TRUE, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.news_posts (id, title, summary, content, category, image_url, published, display_order)
VALUES
  ('news-1', 'Season IV: The Emerald Citadel Has Awakened', 'Explore the newly rebuilt floating spawn citadel, updated Lifesteal heart mechanics, and fresh Economy leaderboards.', 'Season IV introduces an all-new floating citadel hub, custom emerald crystal caves, and cross-realm leaderboards. Join on Java or Bedrock to claim your launch rewards.', 'Major Update', '/images/hero-castle.jpg', TRUE, 1),
  ('news-2', 'Discord-Verified Store & Ticket Fulfillment Live', 'Generate instant purchase invoices directly on the website and complete your order safely with staff in Discord.', 'Our store now generates verifiable purchase request invoices that copy directly to your clipboard for seamless Discord ticket verification.', 'Store', '/images/crate-key.jpg', TRUE, 2),
  ('news-3', 'Weekend Crystal & Sword Practice Tournament', 'Compete in our 64-player single-elimination bracket this Saturday for exclusive titles and crate keys.', 'Sign-ups are open in our Discord events channel. Both Java and Bedrock duelists are welcome to compete in separate or unified brackets.', 'Event', '/images/rank-emblem.jpg', TRUE, 3)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.faq_items (id, question, answer, category, published, display_order)
VALUES
  ('faq-1', 'How do I join Emerald Realms on Java or Bedrock?', 'On Java Edition, add the server IP shown in the Hero section and connect on 1.21+. On Bedrock Edition (Console, Mobile, Windows), enter the Bedrock IP and port 19132.', 'Getting Started', TRUE, 1),
  ('faq-2', 'How does the Discord-based store purchase flow work?', 'Click BUY NOW on any Rank, Coin Pack, or Crate Key, enter your Minecraft username and edition, and click PROCEED TO DISCORD. Your invoice is automatically copied to your clipboard—simply open a purchase ticket in Discord and paste it.', 'Store & Invoices', TRUE, 2),
  ('faq-3', 'Do I need an account to generate a store invoice?', 'No! Guest purchases work with just your Minecraft username and edition. Creating a free account lets you track your invoice history and status updates anytime.', 'Store & Invoices', TRUE, 3),
  ('faq-4', 'Are ranks and items delivered automatically?', 'No automatic payment or automated delivery occurs on the website. All invoices are purchase requests reviewed and fulfilled by verified staff in our official Discord server.', 'Store & Invoices', TRUE, 4)
ON CONFLICT (id) DO NOTHING;
