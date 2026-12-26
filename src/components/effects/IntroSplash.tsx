'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useSite } from '@/components/providers/SiteProvider';

export function IntroSplash() {
  const { siteConfig, reducedMotion } = useSite();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!siteConfig.effects.introEnabled || reducedMotion) return;
    const seen = sessionStorage.getItem('er_intro_seen');
    if (seen) return;

    setVisible(true);
    const timer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem('er_intro_seen', '1');
    }, 1700);

    return () => clearTimeout(timer);
  }, [siteConfig.effects.introEnabled, reducedMotion]);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem('er_intro_seen', '1');
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeInOut' } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#030805]"
        >
          <div className="relative flex flex-col items-center text-center px-6">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="relative mb-6 h-24 w-24 overflow-hidden rounded-2xl border border-amber-400/40 shadow-[0_0_50px_rgba(16,185,129,0.45)]"
            >
              <Image
                src={siteConfig.logoUrl || '/images/logo-emblem.jpg'}
                alt={siteConfig.serverName}
                fill
                className="object-cover"
                priority
              />
            </motion.div>
            <motion.h2
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="font-display text-2xl sm:text-3xl font-bold tracking-[0.22em] text-amber-300 uppercase"
            >
              {siteConfig.serverName}
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="mt-2 text-xs uppercase tracking-[0.3em] text-emerald-400/80"
            >
              Entering the Floating Citadel...
            </motion.p>
            <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-emerald-950">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 1.4, ease: 'easeInOut' }}
                className="h-full w-full bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-400"
              />
            </div>
            <button
              onClick={dismiss}
              className="mt-6 text-xs text-emerald-300/60 hover:text-emerald-200 transition-colors cursor-pointer"
            >
              Skip Intro
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
