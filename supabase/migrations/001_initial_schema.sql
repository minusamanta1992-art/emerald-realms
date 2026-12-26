-- ============================================================================
-- EMERALD REALMS NETWORK - SUPABASE POSTGRESQL SCHEMA
-- ============================================================================
-- Run this migration in your Supabase SQL Editor or via Supabase CLI.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES TABLE (extends auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  minecraft_username TEXT,
  edition TEXT NOT NULL DEFAULT 'Java Edition' CHECK (edition IN ('Java Edition', 'Bedrock Edition')),
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, minecraft_username, edition, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    NEW.raw_user_meta_data->>'minecraft_username',
    COALESCE(NEW.raw_user_meta_data->>'edition', 'Java Edition'),
    'customer'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Security-definer helper to check admin role without RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2. SITE SETTINGS TABLE (stores overrides for site, navigation, features)
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. STORE CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '/images/rank-emblem.jpg',
  style_variant TEXT NOT NULL DEFAULT 'ranks' CHECK (style_variant IN ('ranks', 'coins', 'crates')),
  display_order INT NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. STORE PRODUCTS
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  original_price NUMERIC(10, 2),
  currency TEXT NOT NULL DEFAULT 'USD',
  quantity_label TEXT NOT NULL DEFAULT '1x',
  badge TEXT,
  image_url TEXT NOT NULL DEFAULT '/images/rank-emblem.jpg',
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  available BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. DISCORD-BASED INVOICES (Purchase Requests, NOT proof of payment)
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_code TEXT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  customer_email TEXT,
  minecraft_username TEXT NOT NULL,
  edition TEXT NOT NULL CHECK (edition IN ('Java Edition', 'Bedrock Edition')),
  product_id TEXT NOT NULL,
  product_name TEXT NOT NULL,
  product_category TEXT NOT NULL,
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
  quantity INT NOT NULL DEFAULT 1 CHECK (quantity >= 1),
  total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'Generated' CHECK (
    status IN (
      'Generated',
      'Awaiting Discord Support',
      'Pending',
      'Approved',
      'Rejected',
      'Delivered'
    )
  ),
  internal_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. NEWS POSTS
CREATE TABLE IF NOT EXISTS public.news_posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Announcement',
  image_url TEXT,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. FAQ ITEMS
CREATE TABLE IF NOT EXISTS public.faq_items (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  published BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. ADMIN ACTIVITY LOGS
CREATE TABLE IF NOT EXISTS public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faq_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Admins can manage all profiles" ON public.profiles
  FOR ALL USING (public.is_admin());

-- Site Settings
CREATE POLICY "Public can read site settings" ON public.site_settings
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins can modify site settings" ON public.site_settings
  FOR ALL USING (public.is_admin());

-- Categories
CREATE POLICY "Public can read enabled categories" ON public.categories
  FOR SELECT USING (enabled = TRUE OR public.is_admin());
CREATE POLICY "Admins can manage categories" ON public.categories
  FOR ALL USING (public.is_admin());

-- Products
CREATE POLICY "Public can read products" ON public.products
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins can manage products" ON public.products
  FOR ALL USING (public.is_admin());

-- Invoices
CREATE POLICY "Anyone can create invoice request" ON public.invoices
  FOR INSERT WITH CHECK (TRUE);
CREATE POLICY "Users can view own invoices" ON public.invoices
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins can update/delete invoices" ON public.invoices
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Admins can delete invoices" ON public.invoices
  FOR DELETE USING (public.is_admin());

-- News & FAQ
CREATE POLICY "Public can read published news" ON public.news_posts
  FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Admins can manage news" ON public.news_posts
  FOR ALL USING (public.is_admin());

CREATE POLICY "Public can read published faq" ON public.faq_items
  FOR SELECT USING (published = TRUE OR public.is_admin());
CREATE POLICY "Admins can manage faq" ON public.faq_items
  FOR ALL USING (public.is_admin());

-- Activity logs
CREATE POLICY "Admins can read/write activity logs" ON public.activity_logs
  FOR ALL USING (public.is_admin());

-- Storage bucket for uploaded store/site assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-assets', 'site-assets', TRUE)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read site-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'site-assets');
CREATE POLICY "Admins upload site-assets" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'site-assets' AND public.is_admin());
CREATE POLICY "Admins update/delete site-assets" ON storage.objects
  FOR DELETE USING (bucket_id = 'site-assets' AND public.is_admin());
