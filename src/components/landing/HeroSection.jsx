import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, Users, Sparkles, TrendingUp } from 'lucide-react';

const audiences = [
  { label: 'FOR BRANDS', title: 'Build partnerships that move your business.', description: 'Bring your affiliates and creators together and see the results in one place.', href: '#for-companies', action: 'Explore for companies', icon: TrendingUp },
  { label: 'FOR CREATORS', title: 'Turn your influence into opportunity.', description: 'Discover programs that fit your audience and build lasting brand relationships.', href: '/register', action: 'Join as a creator', icon: Sparkles },
  { label: 'FOR AFFILIATES', title: 'Find brands worth sharing.', description: 'Share your links and follow your referrals, conversions, and earnings.', href: '/register', action: 'Join as a partner', icon: Users },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[#f5f5f0] pb-16 text-[#16241f] sm:pb-24">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-hero-copy className="grid min-h-[min(620px,calc(100svh-4rem))] content-center items-center gap-10 py-16 sm:py-24 lg:min-h-[min(740px,calc(100svh-4rem))] lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:py-24">
          <div>
            <p className="mb-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#496252]"><span className="h-2 w-2 rounded-full bg-[#96c55f]" /> Partnership growth, made simpler</p>
            <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-[-0.055em] text-[#16241f] sm:text-6xl lg:text-[80px]">Better partnerships.<br /><span className="text-[#668c4b]">Bigger possibilities.</span></h1>
            <div className="mt-8 flex flex-wrap gap-3"><a href="#for-companies" className="inline-flex min-h-12 items-center gap-3 rounded-md bg-[#1c3025] px-6 text-sm font-semibold text-white transition hover:bg-[#3c5c41]">Get started <ArrowRight className="h-4 w-4" /></a><Link href="/register" className="inline-flex min-h-12 items-center gap-3 rounded-md border border-[#aab8aa] px-6 text-sm font-semibold text-[#1c3025] transition hover:bg-white">Join as a partner <ArrowUpRight className="h-4 w-4" /></Link></div>
          </div>
          <div className="relative isolate py-7 pl-4 pr-6 sm:py-10 sm:pl-6 sm:pr-10">
            <div aria-hidden="true" className="absolute inset-y-0 right-0 w-[78%] rounded-[6px] bg-[#cbdcb9]" />
            <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-[#e4eae0] shadow-[0_24px_60px_rgba(28,48,37,0.16)]">
              <video className="h-full w-full object-cover" autoPlay muted loop playsInline preload="metadata" aria-label="Partnerships in motion">
                <source src="/videos/partner-hero.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>

        <div data-stagger className="grid gap-4 md:grid-cols-3">
          {audiences.map((item, index) => {
            const Icon = item.icon;
            return <article key={item.label} className={`group flex min-h-[280px] flex-col justify-between rounded-lg p-7 sm:p-8 ${index === 0 ? 'bg-[#dceacb]' : index === 1 ? 'bg-[#e5e8df]' : 'bg-[#eae9e1]'}`}>
              <div><div className="flex items-center justify-between"><span className="text-[11px] font-semibold tracking-[0.14em] text-[#4a6250]">{item.label}</span><span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#aebda9]"><Icon className="h-4 w-4" /></span></div><h2 className="mt-7 max-w-xs text-2xl font-semibold leading-tight tracking-[-0.035em] text-[#16241f]">{item.title}</h2><p className="mt-3 max-w-xs text-sm leading-6 text-[#59685d]">{item.description}</p></div>
              <Link href={item.href} className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#16241f] underline-offset-4 hover:underline">{item.action} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
            </article>;
          })}
        </div>
        <p className="mt-6 flex items-center gap-2 text-xs text-[#647267]"><Check className="h-4 w-4" /> One place to manage the partnerships that matter.</p>
      </div>
    </section>
  );
}
