'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
  Copy,
  Check,
  ShoppingBag,
  BookOpen,
  MessageSquare,
  Users,
  Radio,
} from 'lucide-react';
import type { ServerStatusResponse } from '@/types';
import { useSite } from '@/components/providers/SiteProvider';
import { HeroWorldCanvas } from '@/components/three/HeroWorldCanvas';
import { HowToJoinModal } from '@/components/home/HowToJoinModal';

export function HeroSection() {
  const { siteConfig } = useSite();
  const [status, setStatus] = useState<ServerStatusResponse | null>(null);
  const [copiedTarget, setCopiedTarget] = useState<'java' | 'bedrock' | null>(null);
  const [joinModalOpen, setJoinModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/server-status')
      .then((res) => res.json())
      .then((data: ServerStatusResponse) => {
        if (active) setStatus(data);
      })
      .catch(() => {
        if (active) {
          setStatus({
            configured: false,
            online: false,
            playersOnline: 0,
            playersMax: 0,
            version: siteConfig.server.version,
            address: siteConfig.server.javaIp,
            checkedAt: new Date().toISOString(),
          });
        }
      });
    return () => {
      active = false;
    };
  }, [siteConfig.server.javaIp, siteConfig.server.version]);

  const handleCopy = async (ip: string, target: 'java' | 'bedrock') => {
    try {
      await navigator.clipboard.writeText(ip);
      setCopiedTarget(target);
      setTimeout(() => setCopiedTarget(null), 2200);
    } catch {
      // fallback: open join modal
      setJoinModalOpen(true);
    }
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center pt-24 pb-16 overflow-hidden"
    >
      <HeroWorldCanvas />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          {/* Logo + Live Server Status Row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 flex flex-wrap items-center gap-3"
          >
            <div className="flex items-center gap-2.5 rounded-full border border-emerald-500/30 bg-[#05110b]/80 px-3.5 py-1.5 backdrop-blur-md">
              <div className="relative h-5 w-5 overflow-hidden rounded-md">
                <Image
                  src={siteConfig.logoUrl || '/images/logo-emblem.jpg'}
                  alt={siteConfig.serverName}
                  fill
                  className="object-cover"
                />
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                {siteConfig.hero.badge}
              </span>
            </div>

            {/* Real Server Status Indicator */}
            <div className="flex items-center gap-2 rounded-full border border-emerald-500/25 bg-[#05110b]/80 px-3.5 py-1.5 text-xs backdrop-blur-md">
              {status === null ? (
                <>
                  <Radio className="h-3.5 w-3.5 animate-pulse text-emerald-400" />
                  <span className="text-emerald-200/80">Checking realm status...</span>
                </>
              ) : !status.configured ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-amber-400" />
                  <span className="text-amber-200/90">Status Monitor Standby</span>
                </>
              ) : status.online ? (
                <>
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                  <span className="font-semibold text-emerald-300">ONLINE</span>
                  <span className="text-emerald-100/80 flex items-center gap-1">
                    <Users className="h-3 w-3 text-amber-300" />
                    {status.playersOnline} / {status.playersMax} Players
                  </span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-rose-400" />
                  <span className="font-semibold text-rose-300">OFFLINE</span>
                  <span className="text-emerald-100/60">{status.version}</span>
                </>
              )}
            </div>
          </motion.div>

          {/* Headline & Tagline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-wide text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.8)]"
          >
            {siteConfig.hero.headline}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-3 text-lg sm:text-xl font-medium text-amber-300/95"
          >
            {siteConfig.tagline}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-emerald-100/80"
          >
            {siteConfig.hero.subheadline}
          </motion.p>

          {/* Java & Bedrock IP Copy Cards */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.32 }}
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl"
          >
            <button
              type="button"
              onClick={() => handleCopy(siteConfig.server.javaIp, 'java')}
              className="group flex items-center justify-between rounded-xl fantasy-panel px-4 py-3.5 text-left hover:border-emerald-400/60 transition-all cursor-pointer"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">
                  Java Edition IP
                </p>
                <p className="font-mono-code text-sm sm:text-base font-semibold text-white">
                  {siteConfig.server.javaIp}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 group-hover:bg-emerald-500/25">
                {copiedTarget === 'java' ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleCopy(siteConfig.server.bedrockIp, 'bedrock')}
              className="group flex items-center justify-between rounded-xl fantasy-panel px-4 py-3.5 text-left hover:border-amber-400/60 transition-all cursor-pointer"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
                  Bedrock IP (Port {siteConfig.server.bedrockPort})
                </p>
                <p className="font-mono-code text-sm sm:text-base font-semibold text-white">
                  {siteConfig.server.bedrockIp}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-amber-400/15 px-2.5 py-1.5 text-xs font-semibold text-amber-300 group-hover:bg-amber-400/25">
                {copiedTarget === 'bedrock' ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </div>
            </button>
          </motion.div>

          {/* Primary Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-7 flex flex-wrap items-center gap-3.5"
          >
            <Link
              href="/store"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3.5 text-sm font-bold tracking-wide text-black shadow-[0_0_30px_rgba(16,185,129,0.4)] hover:from-emerald-400 hover:to-emerald-500 transition-all"
            >
              <ShoppingBag className="h-4 w-4" />
              {siteConfig.hero.primaryCtaText}
            </Link>

            <button
              type="button"
              onClick={() => setJoinModalOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-amber-400/45 bg-amber-500/10 px-6 py-3.5 text-sm font-bold tracking-wide text-amber-200 hover:bg-amber-500/20 transition-all cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
              {siteConfig.hero.secondaryCtaText}
            </button>

            <a
              href={siteConfig.discord.inviteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-[#06140d]/85 px-6 py-3.5 text-sm font-bold tracking-wide text-emerald-100 hover:border-emerald-400 hover:bg-emerald-950/80 transition-all"
            >
              <MessageSquare className="h-4 w-4 text-emerald-400" />
              {siteConfig.hero.discordCtaText}
            </a>
          </motion.div>
        </div>
      </div>

      <HowToJoinModal open={joinModalOpen} onClose={() => setJoinModalOpen(false)} />
    </section>
  );
}
