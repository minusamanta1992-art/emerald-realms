import { getSiteData } from '@/lib/data';
import { IntroSplash } from '@/components/effects/IntroSplash';
import { AtmosphericEffects } from '@/components/effects/AtmosphericEffects';
import { Navbar } from '@/components/layout/Navbar';
import { HeroSection } from '@/components/home/HeroSection';
import { HomeSections } from '@/components/home/HomeSections';
import { Footer } from '@/components/layout/Footer';
import { DiscordInvoiceModal } from '@/components/store/DiscordInvoiceModal';
import { InvoiceDrawer } from '@/components/store/InvoiceDrawer';


export default async function HomePage() {
  const {
    navigationConfig,
    featuresConfig,
    storeConfig,
    newsPosts,
    faqItems,
  } = await getSiteData();

  return (
    <div className="relative min-h-screen bg-[#040a07]">
      <IntroSplash />
      <AtmosphericEffects />
      <Navbar navConfig={navigationConfig} />
      {featuresConfig.sections.hero.enabled && <HeroSection />}
      <HomeSections
        featuresConfig={featuresConfig}
        storeConfig={storeConfig}
        newsPosts={newsPosts}
        faqItems={faqItems}
      />
      <DiscordInvoiceModal categories={storeConfig.categories} />
      <InvoiceDrawer />
      <Footer navConfig={navigationConfig} />
    </div>
  );
}
