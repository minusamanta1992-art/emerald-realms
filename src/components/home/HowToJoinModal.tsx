'use client';

import { useState } from 'react';
import { X, Copy, Check, Monitor, Smartphone } from 'lucide-react';
import { useSite } from '@/components/providers/SiteProvider';

export function HowToJoinModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { siteConfig } = useSite();
  const [tab, setTab] = useState<'java' | 'bedrock'>('java');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  if (!open) return null;

  const copyValue = async (val: string, field: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-lg rounded-2xl fantasy-panel gold-shimmer-border p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close how to join modal"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-emerald-200/70 hover:bg-emerald-500/15 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="font-display text-2xl font-bold text-amber-300">
          How to Join {siteConfig.serverName}
        </h3>
        <p className="mt-1 text-sm text-emerald-100/70">
          Supported Version: <span className="text-emerald-300 font-medium">{siteConfig.server.version}</span>
        </p>

        {/* Edition Tabs */}
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-black/40 p-1 border border-emerald-500/20">
          <button
            type="button"
            onClick={() => setTab('java')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              tab === 'java'
                ? 'bg-emerald-500 text-black shadow-md'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            <Monitor className="h-4 w-4" />
            Java Edition
          </button>
          <button
            type="button"
            onClick={() => setTab('bedrock')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              tab === 'bedrock'
                ? 'bg-amber-400 text-black shadow-md'
                : 'text-emerald-200/70 hover:text-white'
            }`}
          >
            <Smartphone className="h-4 w-4" />
            Bedrock Edition
          </button>
        </div>

        {tab === 'java' ? (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl border border-emerald-500/25 bg-black/40 p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-400">
                  Java Server Address
                </p>
                <p className="font-mono-code text-base font-semibold text-white">
                  {siteConfig.server.javaIp}
                </p>
              </div>
              <button
                type="button"
                onClick={() => copyValue(siteConfig.server.javaIp, 'java')}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
              >
                {copiedField === 'java' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy IP
                  </>
                )}
              </button>
            </div>
            <ol className="space-y-2 text-sm text-emerald-100/80 list-decimal list-inside">
              <li>Launch Minecraft: Java Edition ({siteConfig.server.version}).</li>
              <li>Click <strong className="text-white">Multiplayer</strong> then <strong className="text-white">Add Server</strong>.</li>
              <li>Paste <code className="font-mono-code text-emerald-300">{siteConfig.server.javaIp}</code> into Server Address.</li>
              <li>Click <strong className="text-white">Done</strong> and join the floating citadel!</li>
            </ol>
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2 rounded-xl border border-amber-400/25 bg-black/40 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-amber-300">
                    Bedrock IP
                  </p>
                  <p className="font-mono-code text-sm font-semibold text-white break-all">
                    {siteConfig.server.bedrockIp}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(siteConfig.server.bedrockIp, 'bedrock')}
                  className="shrink-0 rounded-lg bg-amber-400/15 border border-amber-400/40 p-2 text-amber-300 hover:bg-amber-400/25 cursor-pointer"
                  aria-label="Copy Bedrock IP"
                >
                  {copiedField === 'bedrock' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
              <div className="rounded-xl border border-amber-400/25 bg-black/40 p-4 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-amber-300">
                    Port
                  </p>
                  <p className="font-mono-code text-sm font-semibold text-white">
                    {siteConfig.server.bedrockPort}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyValue(String(siteConfig.server.bedrockPort), 'port')}
                  className="shrink-0 rounded-lg bg-amber-400/15 border border-amber-400/40 p-2 text-amber-300 hover:bg-amber-400/25 cursor-pointer"
                  aria-label="Copy Bedrock Port"
                >
                  {copiedField === 'port' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <ol className="space-y-2 text-sm text-emerald-100/80 list-decimal list-inside">
              <li>Open Minecraft on iOS, Android, Windows, Xbox, PlayStation, or Switch.</li>
              <li>Navigate to <strong className="text-white">Play → Servers → Add Server</strong>.</li>
              <li>Enter <code className="font-mono-code text-amber-300">{siteConfig.server.bedrockIp}</code> and Port <code className="font-mono-code text-amber-300">{siteConfig.server.bedrockPort}</code>.</li>
              <li>Save and connect to play with Java & Bedrock friends!</li>
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
