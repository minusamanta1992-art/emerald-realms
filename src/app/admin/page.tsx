export const instant = false;
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { getAuthenticatedProfile } from '@/lib/auth';
import { getSiteData } from '@/lib/data';
import { isSupabaseServerConfigured } from '@/lib/supabase/server';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';


export default async function AdminPage() {
  if (!isSupabaseServerConfigured()) {
    return (
      <div className="min-h-screen bg-[#040a07] flex items-center justify-center px-4">
        <div className="max-w-lg rounded-2xl fantasy-panel gold-shimmer-border p-8 text-center space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-300" />
          <h1 className="font-display text-2xl font-bold text-white">
            Admin Panel Requires Supabase Setup
          </h1>
          <p className="text-sm text-emerald-100/75 leading-relaxed">
            Configure <code className="font-mono-code text-emerald-300">NEXT_PUBLIC_SUPABASE_URL</code> and{' '}
            <code className="font-mono-code text-emerald-300">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, run the SQL migrations in{' '}
            <code className="font-mono-code text-amber-300">supabase/migrations/</code>, and promote your account to{' '}
            <code className="font-mono-code text-emerald-300">role = &apos;admin&apos;</code>.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold uppercase text-black"
          >
            <ArrowLeft className="h-4 w-4" /> Return Home
          </Link>
        </div>
      </div>
    );
  }

  const { user, profile } = await getAuthenticatedProfile();

  if (!user) {
    redirect('/login');
  }

  if (!profile || profile.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#040a07] flex items-center justify-center px-4">
        <div className="max-w-md rounded-2xl fantasy-panel p-8 text-center space-y-4">
          <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="font-display text-2xl font-bold text-white">
            Access Denied
          </h1>
          <p className="text-sm text-emerald-100/75">
            Your account does not have administrator privileges.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 px-5 py-2.5 text-xs font-bold uppercase text-emerald-200"
          >
            <ArrowLeft className="h-4 w-4" /> Return Home
          </Link>
        </div>
      </div>
    );
  }

  const {
    siteConfig,
    navigationConfig,
    featuresConfig,
    storeConfig,
    newsPosts,
    faqItems,
  } = await getSiteData();

  return (
    <AdminDashboardClient
      initialSiteConfig={siteConfig}
      initialNavConfig={navigationConfig}
      initialFeaturesConfig={featuresConfig}
      initialStoreConfig={storeConfig}
      initialNews={newsPosts}
      initialFaq={faqItems}
    />
  );
}
