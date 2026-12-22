import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import BrandMarquee from '@/components/landing/BrandMarquee';
import PartnershipSections from '@/components/landing/PartnershipSections';
import CompanyOnboardingSection from '@/components/landing/CompanyOnboardingSection';
import Footer from '@/components/landing/Footer';
import DemoSection from '@/components/landing/DemoSection';
import ChatPreview from '@/components/landing/ChatPreview';

export default function HomePage() {
  return (
    <main className="gp-landing min-h-screen w-full bg-white text-[#16241f]" data-page-enter>
      <Navbar />
      <HeroSection />
      <BrandMarquee />
      <PartnershipSections />
      <CompanyOnboardingSection />
      <DemoSection />
      <Footer />
      <ChatPreview />
    </main>
  );
}
