import { getSiteData } from '@/lib/data';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { StoreClient } from '@/components/store/StoreClient';
import { DiscordInvoiceModal } from '@/components/store/DiscordInvoiceModal';
import { InvoiceDrawer } from '@/components/store/InvoiceDrawer';
import { AtmosphericEffects } from '@/components/effects/AtmosphericEffects';


export default async function StorePage() {
  const { navigationConfig, storeConfig } = await getSiteData();

  return (
    <div className="relative min-h-screen bg-[#040a07]">
      <AtmosphericEffects />
      <Navbar navConfig={navigationConfig} />
      <StoreClient storeConfig={storeConfig} />
      <DiscordInvoiceModal categories={storeConfig.categories} />
      <InvoiceDrawer />
      <Footer navConfig={navigationConfig} />
    </div>
  );
}
