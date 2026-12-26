'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { InvoiceRecord, SiteConfig, StoreProduct, ThemePreset } from '@/types';

interface SiteContextValue {
  siteConfig: SiteConfig;
  themePreset: ThemePreset;
  setThemePreset: (preset: ThemePreset) => void;
  reducedMotion: boolean;
  isMobile: boolean;
  webglSupported: boolean;
  sessionInvoices: InvoiceRecord[];
  addSessionInvoice: (inv: InvoiceRecord) => void;
  activeProductForInvoice: StoreProduct | null;
  openInvoiceModal: (product: StoreProduct) => void;
  closeInvoiceModal: () => void;
  invoiceDrawerOpen: boolean;
  setInvoiceDrawerOpen: (open: boolean) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({
  children,
  initialSiteConfig,
}: {
  children: React.ReactNode;
  initialSiteConfig: SiteConfig;
}) {
  const [themePreset, setThemePresetState] = useState<ThemePreset>(
    initialSiteConfig.theme.preset
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [sessionInvoices, setSessionInvoices] = useState<InvoiceRecord[]>([]);
  const [activeProductForInvoice, setActiveProductForInvoice] =
    useState<StoreProduct | null>(null);
  const [invoiceDrawerOpen, setInvoiceDrawerOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);

    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      setWebglSupported(Boolean(gl));
    } catch {
      setWebglSupported(false);
    }

    const savedTheme = localStorage.getItem('er_theme_preset') as ThemePreset | null;
    if (savedTheme && ['emerald', 'obsidian-gold', 'ancient-jade'].includes(savedTheme)) {
      setThemePresetState(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
    }

    try {
      const savedInv = localStorage.getItem('er_session_invoices');
      if (savedInv) {
        setSessionInvoices(JSON.parse(savedInv));
      }
    } catch {
      // ignore storage errors
    }

    return () => {
      mq.removeEventListener('change', handler);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  const setThemePreset = (preset: ThemePreset) => {
    setThemePresetState(preset);
    document.documentElement.setAttribute('data-theme', preset);
    localStorage.setItem('er_theme_preset', preset);
  };

  const addSessionInvoice = (inv: InvoiceRecord) => {
    setSessionInvoices((prev) => {
      const next = [inv, ...prev.filter((p) => p.invoiceCode !== inv.invoiceCode)].slice(0, 15);
      try {
        localStorage.setItem('er_session_invoices', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  return (
    <SiteContext.Provider
      value={{
        siteConfig: initialSiteConfig,
        themePreset,
        setThemePreset,
        reducedMotion,
        isMobile,
        webglSupported,
        sessionInvoices,
        addSessionInvoice,
        activeProductForInvoice,
        openInvoiceModal: (product) => setActiveProductForInvoice(product),
        closeInvoiceModal: () => setActiveProductForInvoice(null),
        invoiceDrawerOpen,
        setInvoiceDrawerOpen,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
