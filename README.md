# Emerald Realms — 3D Minecraft Network Website & Discord Store

A dark-fantasy 3D Minecraft server network website built with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, **Three.js / React Three Fiber / Drei**, **Framer Motion**, and **Supabase**.

## Key Features

- **3D Minecraft Fantasy World**: Floating voxel castle citadel, rotating emerald crystals, floating islands, firefly particles, fog, mouse parallax, scroll-based camera motion, and automatic fallback for WebGL-unavailable or `prefers-reduced-motion` devices.
- **Discord-Based Store (No Payment Gateway)**:
  - **3 Default Categories**: `RANKS`, `COINS`, `CRATE KEYS`
  - **9 Initial Placeholder Products**: `Rank I–III`, `Coin Pack I–III`, `Crate Key I–III`
  - **Invoice Purchase Flow**: Clicking **BUY NOW** opens the animated Discord Invoice Modal, collects Minecraft username & edition (Java/Bedrock), saves the invoice request, copies the formatted invoice to the clipboard (with manual fallback if blocked), and opens your Discord invite URL.
- **Central Configuration System**:
  - `src/config/site.config.ts`
  - `src/config/store.config.ts`
  - `src/config/features.config.ts`
  - `src/config/navigation.config.ts`
  - Changes made in `/admin` persist in Supabase PostgreSQL (`site_settings`, `categories`, `products`, `news_posts`, `faq_items`) and override the defaults.
- **Protected Admin Dashboard (`/admin`)**:
  - Role-checked on both server and database RLS (`profiles.role = 'admin'`).
  - Manage Products, Categories, Invoices (search/filter/approve/reject/deliver), Website & Discord settings, Section visibility, News, and FAQ.
- **Live Server Status (`/api/server-status`)**:
  - Server-side query to `api.mcsrvstat.us/3/<ip>` with graceful fallback when unconfigured.

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
   ```bash
   cp .env.example .env.local
   ```

3. **Run Supabase Migrations**:
   Open your Supabase project's **SQL Editor** and run in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_data.sql`

4. **Create Your First Admin User**:
   Register an account via `/login`, then run in the Supabase SQL Editor:
   ```sql
   UPDATE public.profiles
   SET role = 'admin'
   WHERE email = 'your-admin-email@example.com';
   ```

5. **Run Development Server**:
   ```bash
   npm run dev
   ```

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Add the environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables**.
4. Deploy!
