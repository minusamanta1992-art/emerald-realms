'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Menu,
  X,
  Palette,
  FileText,
  User,
  Shield,
  MessageSquare,
} from 'lucide-react';
import type { NavigationConfig, ThemePreset } from '@/types';
import { useSite } from '@/components/providers/SiteProvider';
import { createClient } from '@/lib/supabase/client';

export function Navbar({ navConfig }: { navConfig: NavigationConfig }) {
  const {
    siteConfig,
    themePreset,
    setThemePreset,
    sessionInvoices,
    setInvoiceDrawerOpen,
  } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;

    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUserEmail(data.user.email ?? 'Account');
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();
        if (profile?.role === 'admin') setIsAdmin(true);
      }
    });
  }, []);

  const enabledItems = [...navConfig.items]
    .filter((item) => item.enabled)
    .sort((a, b) => a.order - b.order);

  const themes: { id: ThemePreset; label: string; swatch: string }[] = [
    { id: 'emerald', label: 'Emerald Citadel', swatch: 'bg-emerald-500' },
    { id: 'obsidian-gold', label: 'Obsidian Gold', swatch: 'bg-amber-400' },
    { id: 'ancient-jade', label: 'Ancient Jade', swatch: 'bg-teal-400' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#040a07]/90 backdrop-blur-xl border-b border-emerald-500/20 shadow-lg'
          : 'bg-gradient-to-b from-[#040a07]/85 to-transparent'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-amber-400/40 shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-transform group-hover:scale-105">
            <Image
              src={siteConfig.logoUrl || '/images/logo-emblem.jpg'}
              alt={siteConfig.serverName}
              fill
              className="object-cover"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold tracking-wider text-white">
              {siteConfig.serverName}
            </span>
            <span className="text-[10px] uppercase tracking-[0.22em] text-emerald-400">
              Minecraft Network
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6">
          {enabledItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              target={item.external ? '_blank' : undefined}
              rel={item.external ? 'noopener noreferrer' : undefined}
              className="text-sm font-medium text-emerald-100/80 hover:text-amber-300 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          {/* Theme Switcher */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              aria-label="Switch theme"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-950/40 text-emerald-200 hover:border-amber-400/50 hover:text-amber-300 transition-colors cursor-pointer"
            >
              <Palette className="h-4 w-4" />
            </button>
            {themeMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl fantasy-panel p-2 shadow-2xl">
                {themes.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setThemePreset(t.id);
                      setThemeMenuOpen(false);
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                      themePreset === t.id
                        ? 'bg-emerald-500/20 text-amber-300'
                        : 'text-emerald-100/80 hover:bg-emerald-500/10'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${t.swatch}`} />
                    {t.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Invoice History Drawer Trigger */}
          {navConfig.showCartInvoiceButton && (
            <button
              type="button"
              onClick={() => setInvoiceDrawerOpen(true)}
              aria-label="View generated invoices"
              className="relative flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-950/40 px-3 text-xs font-medium text-emerald-100 hover:border-amber-400/50 transition-colors cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5 text-amber-300" />
              <span>Invoices</span>
              {sessionInvoices.length > 0 && (
                <span className="ml-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-black">
                  {sessionInvoices.length}
                </span>
              )}
            </button>
          )}

          {/* Admin Link if Admin */}
          {isAdmin && (
            <Link
              href="/admin"
              className="flex h-9 items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors"
            >
              <Shield className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          {/* Login / Profile */}
          <Link
            href={userEmail ? '/profile' : '/login'}
            className="flex h-9 items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-950/40 px-3 text-xs font-medium text-emerald-100 hover:border-emerald-400/60 transition-colors"
          >
            <User className="h-3.5 w-3.5 text-emerald-400" />
            <span>{userEmail ? 'Profile' : 'Login'}</span>
          </Link>

          {/* Prominent Join Discord CTA */}
          {navConfig.showDiscordButton && (
            <a
              href={siteConfig.discord.inviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-9 items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 px-4 text-xs font-bold tracking-wider text-black shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:from-emerald-400 hover:to-emerald-500 transition-all"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {navConfig.discordButtonLabel}
            </a>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex lg:hidden items-center gap-2">
          {navConfig.showCartInvoiceButton && (
            <button
              type="button"
              onClick={() => setInvoiceDrawerOpen(true)}
              aria-label="Open invoices"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-950/50 text-amber-300"
            >
              <FileText className="h-4 w-4" />
              {sessionInvoices.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[10px] font-bold text-black">
                  {sessionInvoices.length}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-950/60 text-emerald-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-emerald-500/20 bg-[#040a07]/95 backdrop-blur-xl px-4 py-5 space-y-3">
          {enabledItems.map((item) => (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-emerald-100 hover:bg-emerald-500/15"
            >
              {item.label}
            </Link>
          ))}
          <div className="pt-3 border-t border-emerald-500/15 flex flex-wrap gap-2">
            <Link
              href={userEmail ? '/profile' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center rounded-lg border border-emerald-500/30 bg-emerald-950/50 py-2.5 text-xs font-semibold text-emerald-100"
            >
              {userEmail ? 'My Profile' : 'Login / Register'}
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center rounded-lg border border-amber-400/40 bg-amber-500/15 py-2.5 text-xs font-semibold text-amber-300"
              >
                Admin Panel
              </Link>
            )}
          </div>
          {navConfig.showDiscordButton && (
            <a
              href={siteConfig.discord.inviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-emerald-600 py-3 text-xs font-bold tracking-wider text-black"
            >
              <MessageSquare className="h-4 w-4" />
              {navConfig.discordButtonLabel}
            </a>
          )}
        </div>
      )}
    </header>
  );
}
