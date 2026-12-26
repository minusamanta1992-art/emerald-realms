'use client';

import { useEffect, useState } from 'react';
import { useSite } from '@/components/providers/SiteProvider';

export function AtmosphericEffects() {
  const { siteConfig, reducedMotion, isMobile } = useSite();
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const [cursorActive, setCursorActive] = useState(false);

  const showCustomCursor =
    siteConfig.effects.customCursorEnabled && !reducedMotion && !isMobile;

  useEffect(() => {
    if (!showCustomCursor) return;

    const onMove = (e: MouseEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });
    };
    const onDown = () => setCursorActive(true);
    const onUp = () => setCursorActive(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [showCustomCursor]);

  return (
    <>
      {/* Subtle atmospheric thunder/lightning flash */}
      {siteConfig.effects.lightningEnabled && !reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[5] bg-emerald-200/30 animate-lightning mix-blend-screen"
        />
      )}

      {/* Atmospheric emerald mist edges */}
      {siteConfig.effects.fogEnabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[4] bg-[radial-gradient(ellipse_at_bottom,rgba(16,185,129,0.08)_0%,transparent_60%)]"
        />
      )}

      {/* Custom Emerald & Gold Cursor (desktop only) */}
      {showCustomCursor && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${cursorPos.x - 10}px, ${cursorPos.y - 10}px, 0) scale(${
              cursorActive ? 0.75 : 1
            })`,
          }}
          className="pointer-events-none fixed left-0 top-0 z-[90] h-5 w-5 rounded-full border border-amber-400/70 bg-emerald-400/20 shadow-[0_0_16px_rgba(16,185,129,0.6)] transition-transform duration-75 ease-out"
        />
      )}
    </>
  );
}
