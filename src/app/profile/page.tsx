'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User,
  LogOut,
  Save,
  Copy,
  Check,
  Shield,
  ArrowLeft,
  Receipt,
  Loader2,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatInvoiceForDiscord } from '@/lib/invoice';
import { useSite } from '@/components/providers/SiteProvider';
import type { InvoiceRecord, MinecraftEdition, UserProfile } from '@/types';

export default function ProfilePage() {
  const router = useRouter();
  const { siteConfig } = useSite();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [username, setUsername] = useState('');
  const [edition, setEdition] = useState<MinecraftEdition>('Java Edition');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    const load = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (prof) {
        setProfile({
          id: prof.id,
          email: prof.email,
          minecraftUsername: prof.minecraft_username,
          edition: prof.edition,
          role: prof.role,
          createdAt: prof.created_at,
        });
        setUsername(prof.minecraft_username || '');
        setEdition(prof.edition || 'Java Edition');
      }

      const invRes = await fetch('/api/invoices');
      if (invRes.ok) {
        const invData = await invRes.json();
        setInvoices(invData.invoices || []);
      }

      setLoading(false);
    };

    load();
  }, [router, supabase]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !profile) return;
    setSaving(true);
    setSavedMsg(null);
    const { error } = await supabase
      .from('profiles')
      .update({
        minecraft_username: username.trim(),
        edition,
        updated_at: new Date().toISOString(),
      })
      .eq('id', profile.id);

    setSaving(false);
    if (!error) {
      setSavedMsg('Profile saved!');
      setTimeout(() => setSavedMsg(null), 2500);
    }
  };

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push('/');
    router.refresh();
  };

  const copyInv = async (inv: InvoiceRecord) => {
    try {
      await navigator.clipboard.writeText(
        formatInvoiceForDiscord(inv, siteConfig.serverName)
      );
      setCopiedId(inv.invoiceCode);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#040a07] flex items-center justify-center text-emerald-300">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#040a07] py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300 hover:text-amber-300"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
        <div className="flex items-center gap-3">
          {profile?.role === 'admin' && (
            <Link
              href="/admin"
              className="flex items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-amber-500/25"
            >
              <Shield className="h-4 w-4" /> Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-950/40 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/40 cursor-pointer"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>

      {!profile ? (
        <div className="rounded-2xl fantasy-panel p-8 text-center">
          <p className="text-emerald-200/80 mb-4">
            Supabase authentication is not configured in this environment, or you are not signed in.
          </p>
          <Link
            href="/login"
            className="inline-block rounded-xl bg-emerald-500 px-6 py-3 text-xs font-bold uppercase text-black"
          >
            Go to Login
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Form */}
          <div className="rounded-2xl fantasy-panel p-6 h-fit">
            <div className="flex items-center gap-3 mb-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-emerald-300">
                <User className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-display text-lg font-bold text-white">
                  Player Profile
                </h1>
                <p className="text-xs text-emerald-200/60 break-all">{profile.email}</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Minecraft Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full rounded-xl border border-emerald-500/30 bg-black/50 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Edition
                </label>
                <select
                  value={edition}
                  onChange={(e) => setEdition(e.target.value as MinecraftEdition)}
                  className="w-full rounded-xl border border-emerald-500/30 bg-[#040a07] px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                >
                  <option value="Java Edition">Java Edition</option>
                  <option value="Bedrock Edition">Bedrock Edition</option>
                </select>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black hover:bg-emerald-400 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
              {savedMsg && (
                <p className="text-center text-xs font-semibold text-emerald-400">
                  {savedMsg}
                </p>
              )}
            </form>
          </div>

          {/* Invoice History */}
          <div className="lg:col-span-2 rounded-2xl fantasy-panel p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <Receipt className="h-5 w-5 text-amber-300" />
                <h2 className="font-display text-xl font-bold text-white">
                  Generated Invoice History
                </h2>
              </div>
              <Link
                href="/store"
                className="text-xs font-bold uppercase tracking-wider text-emerald-400 hover:text-amber-300"
              >
                + New Store Request
              </Link>
            </div>

            {invoices.length === 0 ? (
              <div className="rounded-xl border border-emerald-500/20 bg-black/30 p-8 text-center text-sm text-emerald-200/60">
                You have not generated any store invoices yet.
              </div>
            ) : (
              <div className="space-y-3">
                {invoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="rounded-xl border border-emerald-500/25 bg-black/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono-code text-xs font-bold text-amber-300">
                          {inv.invoiceCode}
                        </span>
                        <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                          {inv.status}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {inv.productName} ({inv.productCategory}) × {inv.quantity}
                      </p>
                      <p className="text-xs text-emerald-200/60">
                        IGN: {inv.minecraftUsername} · Total: ${inv.totalAmount.toFixed(2)} ·{' '}
                        {new Date(inv.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => copyInv(inv)}
                      className="shrink-0 flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/60 px-3.5 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50 cursor-pointer"
                    >
                      {copiedId === inv.invoiceCode ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" /> Copy Invoice
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
