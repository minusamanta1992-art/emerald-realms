'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MessageSquare,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  Receipt,
  Loader2,
} from 'lucide-react';
import type { InvoiceRecord, MinecraftEdition, StoreCategory } from '@/types';
import { useSite } from '@/components/providers/SiteProvider';
import { createClient } from '@/lib/supabase/client';
import {
  formatInvoiceForDiscord,
  generateInvoiceCode,
  isValidMinecraftUsername,
} from '@/lib/invoice';

export function DiscordInvoiceModal({
  categories,
}: {
  categories: StoreCategory[];
}) {
  const {
    siteConfig,
    activeProductForInvoice: product,
    closeInvoiceModal,
    addSessionInvoice,
  } = useSite();

  const [username, setUsername] = useState('');
  const [edition, setEdition] = useState<MinecraftEdition>('Java Edition');
  const [quantity, setQuantity] = useState(1);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [previewCode, setPreviewCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [finalizedInvoice, setFinalizedInvoice] = useState<InvoiceRecord | null>(
    null
  );
  const [clipboardCopied, setClipboardCopied] = useState(false);
  const [clipboardFailed, setClipboardFailed] = useState(false);

  useEffect(() => {
    if (!product) return;
    setPreviewCode(generateInvoiceCode());
    setQuantity(1);
    setError(null);
    setFinalizedInvoice(null);
    setClipboardCopied(false);
    setClipboardFailed(false);

    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user) {
        setUserEmail(data.user.email ?? null);
        const { data: profile } = await supabase
          .from('profiles')
          .select('minecraft_username, edition')
          .eq('id', data.user.id)
          .single();
        if (profile?.minecraft_username) {
          setUsername(profile.minecraft_username);
        }
        if (profile?.edition) {
          setEdition(profile.edition as MinecraftEdition);
        }
      }
    });
  }, [product]);

  if (!product) return null;

  const categoryName =
    categories.find((c) => c.id === product.categoryId)?.name ?? 'Store';
  const totalAmount = Number((product.price * quantity).toFixed(2));

  const invoicePreviewText = formatInvoiceForDiscord(
    {
      invoiceCode: finalizedInvoice?.invoiceCode ?? previewCode,
      productName: product.name,
      productId: product.id,
      productCategory: categoryName,
      unitPrice: product.price,
      quantity,
      totalAmount,
      currency: product.currency || 'USD',
      minecraftUsername: username.trim() || '[Enter Username]',
      edition,
      customerEmail: userEmail,
      createdAt: finalizedInvoice?.createdAt ?? new Date().toISOString(),
      status: finalizedInvoice?.status ?? 'Generated',
    },
    siteConfig.serverName
  );

  const handleProceedToDiscord = async () => {
    setError(null);
    if (!isValidMinecraftUsername(username, edition)) {
      setError(
        edition === 'Java Edition'
          ? 'Please enter a valid Java username (3-16 characters, letters/numbers/underscores).'
          : 'Please enter a valid Bedrock gamertag (3-20 characters).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/invoices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          quantity,
          minecraftUsername: username.trim(),
          edition,
          status: 'Awaiting Discord Support',
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.invoice) {
        throw new Error(data.error || 'Could not generate invoice');
      }

      const savedInvoice: InvoiceRecord = data.invoice;
      setFinalizedInvoice(savedInvoice);
      addSessionInvoice(savedInvoice);

      const formatted = formatInvoiceForDiscord(
        savedInvoice,
        siteConfig.serverName
      );

      let copied = false;
      try {
        await navigator.clipboard.writeText(formatted);
        copied = true;
        setClipboardCopied(true);
        setClipboardFailed(false);
      } catch {
        setClipboardFailed(true);
        setClipboardCopied(false);
      }

      // Open configured Discord invite URL in a new tab
      const discordUrl =
        siteConfig.discord.purchaseSupportUrl || siteConfig.discord.inviteUrl;
      window.open(discordUrl, '_blank', 'noopener,noreferrer');

      if (copied) {
        setClipboardCopied(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create invoice');
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualCopy = async () => {
    try {
      await navigator.clipboard.writeText(invoicePreviewText);
      setClipboardCopied(true);
      setClipboardFailed(false);
    } catch {
      setClipboardFailed(true);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="relative w-full max-w-2xl rounded-2xl fantasy-panel gold-shimmer-border p-6 sm:p-8 max-h-[92vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={closeInvoiceModal}
            aria-label="Close invoice modal"
            className="absolute right-4 top-4 rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Discord Purchase Invoice
              </h2>
              <p className="text-xs text-emerald-300/80">
                No online payment is collected here. Paste your invoice in a Discord ticket.
              </p>
            </div>
          </div>

          {/* Step 1: Customer Information */}
          {!finalizedInvoice && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Minecraft Username *
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your exact IGN"
                  className="w-full rounded-xl border border-emerald-500/30 bg-black/50 px-4 py-2.5 text-sm text-white placeholder:text-emerald-200/35 focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(Math.max(1, Math.min(99, Number(e.target.value) || 1)))
                  }
                  className="w-full rounded-xl border border-emerald-500/30 bg-black/50 px-4 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1.5">
                  Minecraft Edition
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['Java Edition', 'Bedrock Edition'] as MinecraftEdition[]).map(
                    (ed) => (
                      <button
                        key={ed}
                        type="button"
                        onClick={() => setEdition(ed)}
                        className={`rounded-xl border py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                          edition === ed
                            ? 'border-emerald-400 bg-emerald-500/20 text-white'
                            : 'border-emerald-500/20 bg-black/40 text-emerald-200/70 hover:border-emerald-400/40'
                        }`}
                      >
                        {ed}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Invoice Preview Card */}
          <div className="mt-6 rounded-xl border border-emerald-500/25 bg-[#030805] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-500/15 pb-3 mb-3">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-emerald-400">
                  Invoice ID
                </p>
                <p className="font-mono-code text-sm font-bold text-amber-300">
                  {finalizedInvoice?.invoiceCode ?? previewCode}
                </p>
              </div>
              <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-[11px] font-bold text-amber-300">
                {finalizedInvoice?.status ?? 'Generated (Preview)'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-emerald-200/50 block">Product</span>
                <span className="font-semibold text-white">{product.name}</span>
              </div>
              <div>
                <span className="text-emerald-200/50 block">Category</span>
                <span className="font-semibold text-emerald-200">{categoryName}</span>
              </div>
              <div>
                <span className="text-emerald-200/50 block">Product ID</span>
                <span className="font-mono-code text-emerald-200">{product.id}</span>
              </div>
              <div>
                <span className="text-emerald-200/50 block">Player</span>
                <span className="font-semibold text-white">
                  {username.trim() || '—'} ({edition === 'Java Edition' ? 'Java' : 'Bedrock'})
                </span>
              </div>
              <div>
                <span className="text-emerald-200/50 block">Unit × Qty</span>
                <span className="font-semibold text-white">
                  ${product.price.toFixed(2)} × {quantity}
                </span>
              </div>
              <div>
                <span className="text-emerald-200/50 block">Total Amount</span>
                <span className="font-display text-base font-extrabold text-amber-300">
                  ${totalAmount.toFixed(2)} {product.currency}
                </span>
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-xs text-rose-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              {error}
            </div>
          )}

          {/* Post-generation confirmation & fallback manual copy */}
          {finalizedInvoice && (
            <div className="mt-5 space-y-3">
              <div
                className={`rounded-xl border p-4 text-xs sm:text-sm ${
                  clipboardCopied
                    ? 'border-emerald-400/50 bg-emerald-950/50 text-emerald-100'
                    : 'border-amber-400/50 bg-amber-950/40 text-amber-100'
                }`}
              >
                {clipboardCopied ? (
                  <p className="font-semibold text-emerald-300 flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    Invoice copied to your clipboard!
                  </p>
                ) : (
                  <p className="font-semibold text-amber-300">
                    Automatic clipboard copy was blocked by your browser. Please use the COPY INVOICE button below.
                  </p>
                )}
                <p className="mt-1.5 text-emerald-100/80">
                  {siteConfig.discord.purchaseInstructions}
                </p>
              </div>

              {clipboardFailed && (
                <pre className="max-h-40 overflow-auto rounded-xl border border-emerald-500/20 bg-black/70 p-3 font-mono-code text-[11px] text-emerald-200">
                  {invoicePreviewText}
                </pre>
              )}

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleManualCopy}
                  className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-5 py-3 text-xs font-bold uppercase tracking-wider text-emerald-200 hover:bg-emerald-500/25 cursor-pointer"
                >
                  {clipboardCopied ? (
                    <>
                      <Check className="h-4 w-4" /> Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" /> COPY INVOICE
                    </>
                  )}
                </button>
                <a
                  href={siteConfig.discord.purchaseSupportUrl || siteConfig.discord.inviteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-black"
                >
                  <ExternalLink className="h-4 w-4" /> Open Discord Again
                </a>
              </div>
            </div>
          )}

          {/* Primary Action Button */}
          {!finalizedInvoice && (
            <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-emerald-500/20 pt-5">
              <p className="text-[11px] text-emerald-200/60">
                Clicking below saves your purchase request, copies the invoice, and opens Discord.
              </p>
              <button
                type="button"
                disabled={submitting}
                onClick={handleProceedToDiscord}
                className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-7 py-3.5 text-xs font-extrabold uppercase tracking-wider text-black shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-50 transition-all cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Generating...
                  </>
                ) : (
                  <>
                    <MessageSquare className="h-4 w-4" />
                    {siteConfig.discord.buttonText || 'PROCEED TO DISCORD'}
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
