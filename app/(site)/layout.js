import Header from '@/components/Header';
import PageTransition from '@/components/PageTransition';
import Footer from '@/components/Footer';
import SnowEffect from '@/components/SnowEffect';
import { getSettings } from '@/lib/content';

export default async function SiteLayout({ children }) {
  const { snowEffect } = await getSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <SnowEffect mode={snowEffect} />
      <Header />
      <PageTransition>
        <main className="flex-1">{children}</main>
      </PageTransition>
      <Footer />
    </div>
  );
}
