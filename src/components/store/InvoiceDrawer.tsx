'use client';

import { useState } from 'react';
import { X, Copy, Check, ExternalLink, FileText } from 'lucide-react';
import { useSite } from '@/components/providers/SiteProvider';
import { formatInvoiceForDiscord } from '@/lib/invoice';

export function InvoiceDrawer() {
  const {
    siteConfig,
    sessionInvoices,
    invoiceDrawerOpen,
    setInvoiceDrawerOpen,
  } = useSite();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!invoiceDrawerOpen) return null;

  const copyInvoice = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-[85] flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="h-full w-full max-w-md fantasy-panel border-l border-emerald-500/30 p-6 flex flex-col">
        <div className="flex items-center justify-between border-b border-emerald-500/20 pb-4">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-amber-300" />
            <h3 className="font-display text-lg font-bold text-white">
              Generated Invoices
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setInvoiceDrawerOpen(false)}
            aria-label="Close invoice drawer"
            className="rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto space-y-3 pr-1">
          {sessionInvoices.length === 0 ? (
            <div className="rounded-xl border border-emerald-500/20 bg-black/30 p-6 text-center text-sm text-emerald-200/60">
              No invoices generated in this session yet. Click <strong>BUY NOW</strong> on any store item to create a Discord purchase invoice.
            </div>
          ) : (
            sessionInvoices.map((inv) => {
              const formatted = formatInvoiceForDiscord(inv, siteConfig.serverName);
              return (
                <div
                  key={inv.invoiceCode}
                  className="rounded-xl border border-emerald-500/25 bg-black/40 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-code text-xs font-bold text-amber-300">
                      {inv.invoiceCode}
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {inv.productName} × {inv.quantity} — ${inv.totalAmount.toFixed(2)}
                  </p>
                  <p className="text-xs text-emerald-200/65">
                    IGN: {inv.minecraftUsername} ({inv.edition})
                  </p>
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyInvoice(inv.invoiceCode, formatted)}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-950/60 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-900/50 cursor-pointer"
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
                    <a
                      href={siteConfig.discord.inviteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-bold text-black"
                    >
                      <ExternalLink className="h-3.5 w-3.5" /> Discord
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
