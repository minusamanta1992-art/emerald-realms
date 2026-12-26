'use client';

import Link from 'next/link';
import Image from 'next/image';
import { MessageSquare, Video, LifeBuoy, Globe } from 'lucide-react';
import type { NavigationConfig } from '@/types';
import { useSite } from '@/components/providers/SiteProvider';

export function Footer({ navConfig }: { navConfig: NavigationConfig }) {
  const { siteConfig } = useSite();

  const navItems = [...navConfig.items]
    .filter((i) => i.enabled)
    .sort((a, b) => a.order - b.order);

  const socials = siteConfig.socialLinks.filter((s) => s.enabled);

  const renderSocialIcon = (icon: string) => {
    switch (icon) {
      case 'discord':
        return <MessageSquare className="h-4 w-4" />;
      case 'youtube':
        return <Video className="h-4 w-4" />;
      case 'support':
        return <LifeBuoy className="h-4 w-4" />;
      default:
        return <Globe className="h-4 w-4" />;
    }
  };

  return (
    <footer className="relative z-10 border-t border-emerald-500/20 bg-[#030805]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="md:col-span-2 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="relative h-10 w-10 overflow-hidden rounded-xl border border-amber-400/40">
                <Image
                  src={siteConfig.logoUrl || '/images/logo-emblem.jpg'}
                  alt={siteConfig.serverName}
                  fill
                  className="object-cover"
                />
              </div>
              <span className="font-display text-xl font-bold tracking-wider text-white">
                {siteConfig.websiteName}
              </span>
            </Link>
            <p className="max-w-md text-xs sm:text-sm leading-relaxed text-emerald-100/65">
              {siteConfig.footer.description}
            </p>
          </div>

          {/* Navigation Links */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-amber-300 mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-sm">
              {navItems.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="text-emerald-100/70 hover:text-emerald-300 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/login"
                  className="text-emerald-100/70 hover:text-emerald-300 transition-colors"
                >
                  Customer Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Community & Support */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-amber-300 mb-4">
              Community & Links
            </h4>
            <ul className="space-y-2.5 text-sm">
              {socials.map((s) => (
                <li key={s.id}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-emerald-100/70 hover:text-amber-300 transition-colors"
                  >
                    {renderSocialIcon(s.icon)}
                    {s.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={siteConfig.links.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-emerald-100/70 hover:text-amber-300 transition-colors"
                >
                  <Video className="h-4 w-4" />
                  YouTube Channel
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-emerald-500/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/50">
          <p>{siteConfig.footer.copyrightText}</p>
          <p>
            Java: <span className="font-mono-code text-emerald-300/80">{siteConfig.server.javaIp}</span> · Bedrock:{' '}
            <span className="font-mono-code text-amber-300/80">{siteConfig.server.bedrockIp}:{siteConfig.server.bedrockPort}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
