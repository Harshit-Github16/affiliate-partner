import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import InfinitePartnerShowcase from '@/components/landing/InfinitePartnerShowcase';
import WorkflowSection from '@/components/landing/WorkflowSection';
import EarningReferSection from '@/components/landing/EarningReferSection';
import DeveloperArchitectureSection from '@/components/landing/DeveloperArchitectureSection';
import LandingShowcase from '@/components/landing/LandingShowcase';
import StepsToEnrollSection from '@/components/landing/StepsToEnrollSection';
import CompanyOnboardingSection from '@/components/landing/CompanyOnboardingSection';
import PricingSection from '@/components/landing/PricingSection';
import FaqSection from '@/components/landing/FaqSection';
import ContactSection from '@/components/landing/ContactSection';
import Footer from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <main className="gp-landing min-h-screen w-full bg-white text-slate-900" data-page-enter>
      <Navbar />
      <HeroSection />
      <InfinitePartnerShowcase />
      <WorkflowSection />
      <EarningReferSection />
      <DeveloperArchitectureSection />
      <LandingShowcase />
      <StepsToEnrollSection />
      <PricingSection />
      <CompanyOnboardingSection />
      <FaqSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
