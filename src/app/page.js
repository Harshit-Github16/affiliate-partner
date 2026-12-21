import Navbar from '@/components/landing/Navbar';
import HeroSection from '@/components/landing/HeroSection';
import Footer from '@/components/landing/Footer';

export default function HomePage() {
  return (
    <main className="gp-landing min-h-screen bg-white text-slate-900" data-page-enter>
      <Navbar />
      <HeroSection />
      <Footer />
    </main>
  );
}
