import type { Metadata } from 'next';
import { Cinzel, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { getSiteData } from '@/lib/data';
import { SiteProvider } from '@/components/providers/SiteProvider';

export const instant = false;

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
});

export async function generateMetadata(): Promise<Metadata> {
  const { siteConfig } = await getSiteData();
  return {
    title: `${siteConfig.websiteName} — ${siteConfig.tagline}`,
    description: siteConfig.description,
    icons: {
      icon: siteConfig.faviconUrl || '/favicon.ico',
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { siteConfig } = await getSiteData();

  return (
    <html
      lang="en"
      data-theme={siteConfig.theme.preset}
      className={`${cinzel.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <SiteProvider initialSiteConfig={siteConfig}>
          {children}
        </SiteProvider>
      </body>
    </html>
  );
}
