import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check, CircleDollarSign, Link2, Star, UsersRound } from 'lucide-react';

const capabilities = [
  { number: '01', icon: UsersRound, title: 'Find the right partners', copy: 'Connect your brand with affiliates and creators who understand your audience.' },
  { number: '02', icon: Link2, title: 'Follow every referral', copy: 'Give partners their own links and codes, then track the activity they bring.' },
  { number: '03', icon: CircleDollarSign, title: 'Make every sale count', copy: 'Set commission terms and keep earnings and payout records in one place.' },
];
const plans = [
  { name: 'Starter', price: '₹1,999', detail: 'Up to 25 active partners', description: 'For your first steps into partnerships.', number: '01' },
  { name: 'Growth', price: '₹4,999', detail: 'Up to 100 active partners', description: 'For programs ready to grow their reach.', number: '02' },
  { name: 'Business', price: '₹9,999', detail: 'Up to 500 active partners', description: 'For established, growing partner teams.', number: '03' },
  { name: 'Enterprise', price: 'Custom', detail: 'For larger partner programs', description: 'For more complex partnership needs.', number: '04' },
];
const questions = [
  ['What is PartnerZee?', 'PartnerZee helps companies manage affiliate and creator partnerships, while partners can discover programs and track their referrals and earnings.'],
  ['Who can join as a partner?', 'Affiliate marketers, influencers, creators, and publishers can register and explore available company programs.'],
  ['How do companies get started?', 'Send a company registration request for Super Admin review. After approval, a Super Admin completes the company workspace and admin account setup.'],
  ['How are commissions calculated?', 'Companies can configure fixed or percentage commission terms for partners. Earnings depend on the program terms and tracked conversions.'],
  ['How are partners paid?', 'Partners can request an available balance after adding supported payout details. The company reviews the request and can record a payment manually; a manual record is not independent proof that funds arrived. International payout execution is not yet available.'],
  ['Does PartnerZee verify payments with a gateway?', 'Signed company events identify the company integration; they do not independently verify a gateway payment. The company must verify payment and order details on its own server.'],
  ['What happens when an order is refunded?', 'Partial or repeated refunds and refunds linked to paid commissions require manual reconciliation. Automated handling for these cases is not yet available.'],
];
const testimonials = [
  { name: 'Aarav Mehta', role: 'CEO, Sample SaaS Company', quote: 'Having our partner activity in one place makes it much easier to see where our program is growing.' },
  { name: 'Priya Sharma', role: 'Content Creator', quote: 'I can focus on creating useful content while keeping my partnerships and referral activity organised.' },
  { name: 'Rohan Kapoor', role: 'Affiliate Partner', quote: 'A clear view of my links and referrals helps me understand how my promotions are performing.' },
  { name: 'Ananya Rao', role: 'Founder, Sample D2C Brand', quote: 'A thoughtful partner program starts with good relationships and a simple way to manage them.' },
  { name: 'Karan Malhotra', role: 'Finance Influencer', quote: 'Finding programs that fit my audience is an important part of building trust with my community.' },
  { name: 'Neha Gupta', role: 'Partnerships Manager', quote: 'Bringing applications, partners and results together gives our team a clearer picture of the program.' },
  { name: 'Vikram Sethi', role: 'CEO, Sample EdTech Company', quote: 'The right partnerships can introduce your business to audiences you would not reach on your own.' },
  { name: 'Ishita Verma', role: 'Lifestyle Creator', quote: 'It is helpful to have one place to follow the brands I work with and the results we create.' },
  { name: 'Aditya Nair', role: 'Affiliate Marketer', quote: 'Understanding which referrals lead to conversions helps me plan my next campaign with confidence.' },
  { name: 'Meera Joshi', role: 'Marketing Lead', quote: 'A well-organised workspace makes it easier to keep partner conversations and progress moving.' },
  { name: 'Kabir Arora', role: 'Tech Publisher', quote: 'I look for partnerships that feel relevant to my readers and give me a clear way to track activity.' },
  { name: 'Sara Khan', role: 'PartnerZee User', quote: 'Simple tools and clear information make managing day-to-day partnership work much more approachable.' },
];

export default function PartnershipSections() {
  return <>
    <section id="workflow" className="bg-white py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-reveal className="grid gap-6 lg:grid-cols-[1fr_0.55fr] lg:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">The partnership platform</p><h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl lg:text-6xl">Great partnerships deserve a better way to grow.</h2></div><p className="max-w-md text-base leading-7 text-[#617065]">From the first introduction to the next conversion, keep the people and progress behind your program connected.</p></div>
        <div data-stagger className="mt-12 grid gap-4 md:grid-cols-3 lg:mt-16">{capabilities.map(({ number, icon: Icon, title, copy }) => <article key={number} className="flex flex-col rounded-md border border-[#dce3d9] bg-[#fafbf8] p-4"><div aria-hidden="true" className="flex h-36 items-end rounded-md border border-[#dce6d7] bg-[#edf3e9] p-6"><Icon className="h-10 w-10 text-[#668c4b]" strokeWidth={1.4} /></div><div className="px-2 pb-3 pt-6"><div className="flex items-center justify-between text-[#78906d]"><span className="font-mono text-xs">{number} / 03</span><Icon className="h-5 w-5" /></div><h3 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h3><p className="mt-3 text-sm leading-6 text-[#66746a]">{copy}</p></div></article>)}</div>
      </div>
    </section>

    <section id="companies" className="bg-[#e9eee4] py-20 text-[#16241f] sm:py-28"><div className="gp-section-container mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-center lg:gap-24"><div className="rounded-lg border border-[#cddbc8] bg-[#f7faf4] p-6 sm:p-10"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">A connected workspace</p><div className="mt-8 space-y-3">{[["01", "Company review", "Review applications and configure partner terms."], ["02", "Partner sharing", "Partners share their assigned links and codes."], ["03", "Activity records", "Follow attributed customers, company-reported events and commissions."]].map(([number, title, copy]) => <div key={number} className="flex gap-4 rounded-md border border-[#dce8d7] bg-white p-5"><span className="font-mono text-xs text-[#78906d]">{number}</span><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-sm leading-6 text-[#66746a]">{copy}</p></div></div>)}</div></div><div data-reveal><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Made for connection</p><h2 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">The right partners make all the difference.</h2><p className="mt-6 max-w-lg text-base leading-7 text-[#5c6d60]">Bring your existing partners on board or explore opportunities across companies, creators, and affiliates. Build relationships around the audiences and products that fit.</p><a href="#for-companies" className="mt-8 inline-flex items-center gap-3 border-b border-[#16241f] pb-2 text-sm font-semibold">Explore PartnerZee <ArrowUpRight className="h-4 w-4" /></a></div></div></section>

    <section id="steps" className="bg-[#f7f8f4] py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-reveal className="grid gap-5 lg:grid-cols-[1fr_0.55fr] lg:items-end">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">How PartnerZee works</p><h2 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">Two sides. One shared journey.</h2></div>
          <p className="max-w-md text-sm leading-7 text-[#617065]">From an application to a commission record, see what each person does and where to go next.</p>
        </div>
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <article className="rounded-lg border border-[#dce4d8] bg-white p-6 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#668c4b]">For companies</p><h3 className="mt-3 text-2xl font-semibold tracking-tight">Build your partner program.</h3>
            <ol className="mt-7 space-y-5 border-t border-[#e4ebe0] pt-6">
              {[['01','Request your workspace','Submit your company details for Super Admin review. After approval, the admin completes workspace setup.'],['02','Review partner applications','Set commission terms and assign a promo code when you approve a partner.'],['03','Follow activity and payouts','View company-reported transactions and commission records; review and manually record payout requests.']].map(([n,title,copy]) => <li key={n} className="flex gap-4"><span className="font-mono text-xs text-[#78906d]">{n}</span><div><h4 className="text-sm font-semibold">{title}</h4><p className="mt-1 text-sm leading-6 text-[#66746a]">{copy}</p></div></li>)}
            </ol>
            <a href="#for-companies" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#496a3f] underline underline-offset-4">Request company registration <ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
          </article>
          <article className="rounded-lg border border-[#cfdcc8] bg-[#eaf2e5] p-6 sm:p-9">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#668c4b]">For partners</p><h3 className="mt-3 text-2xl font-semibold tracking-tight">Find brands you want to share.</h3>
            <ol className="mt-7 space-y-5 border-t border-[#d3e2ce] pt-6">
              {[['01','Register and verify','Create a partner account, verify your email and complete your profile.'],['02','Apply and share','Apply to visible companies. Once approved and set up, share your referral link or promo code.'],['03','Track earnings','See attributed customers and reported transactions, then request available earnings when eligible.']].map(([n,title,copy]) => <li key={n} className="flex gap-4"><span className="font-mono text-xs text-[#78906d]">{n}</span><div><h4 className="text-sm font-semibold">{title}</h4><p className="mt-1 text-sm leading-6 text-[#66746a]">{copy}</p></div></li>)}
            </ol>
            <Link href="/register" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#496a3f] underline underline-offset-4">Register as a partner <ArrowRight aria-hidden="true" className="h-4 w-4" /></Link>
          </article>
        </div>
        <p className="mt-5 text-xs leading-6 text-[#66746a]">Payouts are company-managed records. Provider-confirmed settlement and international payout execution are not currently established. <Link href="/docs#payouts" className="font-semibold text-[#496a3f] underline">Read payout guidance</Link></p>
      </div>
    </section>

    <section id="developers" className="bg-[#1c3025] py-20 text-white sm:py-28"><div className="gp-section-container mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-2 lg:items-center lg:gap-24"><div data-reveal><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b9d49e]">Built for your business</p><h2 className="mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">Your program, connected to the tools you already use.</h2><p className="mt-6 max-w-lg text-base leading-7 text-white/70">Use the browser SDK to capture referral context and send company-server events for signups and transactions. Your server remains responsible for validating payment and order details.</p><a href="#for-companies" className="mt-8 inline-flex items-center gap-3 rounded-md bg-[#d9efc4] px-6 py-3.5 text-sm font-semibold text-[#1c3025] hover:bg-white">Get started <ArrowRight className="h-4 w-4" /></a><a href="/docs#developers" className="mt-4 inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold text-[#d9efc4] underline underline-offset-4 hover:text-white">Read developer documentation <ArrowRight aria-hidden="true" className="h-4 w-4" /></a></div><div className="rounded-lg border border-[#647969] bg-[#263e30] p-6 sm:p-10"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b9d49e]">Integration overview</p><ol className="mt-8 space-y-0">{[["01", "Capture referral context", "Install the browser SDK using your publishable key."], ["02", "Validate on your server", "Check the customer, order and payment details in your own systems."], ["03", "Send signed events", "Send signup and transaction events using your server-side secret."]].map(([number, title, copy]) => <li key={number} className="flex gap-4 border-t border-white/15 py-5"><span className="font-mono text-xs text-[#b9d49e]">{number}</span><div><p className="text-sm font-semibold text-white">{title}</p><p className="mt-1 text-sm leading-6 text-white/70">{copy}</p></div></li>)}</ol><p className="border-t border-white/15 pt-5 text-xs leading-5 text-white/65">A signed company event is not independent payment-gateway verification.</p></div></div></section>

    <section id="pricing" className="bg-[#f5f7f1] py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-reveal className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Pricing built for progress</p><h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl">Start where you are.<br />Grow from there.</h2><p className="mt-5 max-w-lg text-sm leading-7 text-[#66746a]">Thoughtful plans for companies at every stage of their partner journey.</p></div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d1dfca] bg-white px-4 py-2 text-xs font-medium text-[#496252]"><span className="h-1.5 w-1.5 rounded-full bg-[#83a970]" /> Monthly company plans</span>
        </div>
        <div data-stagger className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => <article key={plan.name} className={`group relative flex min-h-[410px] flex-col overflow-hidden rounded-lg border p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(28,48,37,.09)] ${plan.name === 'Growth' ? 'border-[#91ae84] bg-[#eaf2e5] shadow-[0_12px_32px_rgba(49,82,43,.09)]' : 'border-[#dce4d8] bg-white'}`}>
            <div className="flex min-h-7 items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-[0.15em] text-[#64845c]">{plan.name}</span>{plan.name === 'Growth' ? <span className="rounded-full bg-[#d1e4c7] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#365c35]">Recommended</span> : <span className="font-mono text-xs text-[#a1afa1]">{plan.number} / 04</span>}</div>
            <div className="mt-8 flex items-baseline gap-1.5"><span className="text-[38px] font-semibold tracking-[-0.055em] text-[#16241f]">{plan.price}</span>{plan.price !== 'Custom' && <span className="text-sm text-[#7b897d]">/ month</span>}</div>
            <p className="mt-3 min-h-[48px] text-sm leading-6 text-[#758278]">{plan.description}</p>
            <div className="my-6 h-px bg-[#dce7d7]" />
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-[#81947e]">Partner capacity</p>
            <p className="mt-4 flex items-start gap-2.5 text-sm font-medium text-[#405346]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e1eedb]"><Check className="h-3 w-3 text-[#4e7747]" /></span>{plan.detail}</p>
            <a href="#for-companies" className={`mt-auto flex min-h-12 items-center justify-between rounded-md px-4 text-sm font-semibold transition ${plan.name === 'Growth' ? 'bg-[#1c3025] text-white hover:bg-[#3c5c41]' : 'border border-[#d6e1d2] bg-white text-[#1c3025] hover:border-[#94ad8c] hover:bg-[#f7faf5]'}`}>{plan.name === 'Enterprise' ? 'Talk to our team' : 'Request registration'} <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></a>
          </article>)}
        </div>
        <p className="mt-6 text-xs leading-5 text-[#788579]">Affiliate commissions are separate. Applicable taxes and payment-provider charges, if any, are additional.</p>
      </div>
    </section>

    <section id="testimonials" className="bg-white py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-reveal className="grid gap-5 lg:grid-cols-[1fr_0.5fr] lg:items-end"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Better together</p><h2 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">What people are saying.</h2></div><p className="max-w-md text-sm leading-7 text-[#66746a]">Perspectives from the people behind great partnerships.</p></div>
        <p className="mt-6 text-xs text-[#788579]">Sample reviews for illustration; not actual customer testimonials.</p>
        <div className="gp-testimonials-marquee mt-8 overflow-hidden pb-5" tabIndex={0} aria-label="Sample partner reviews">
          <div className="gp-testimonials-track">
          {[0, 1].map((copy) => <div key={copy} className="gp-testimonials-group" aria-hidden={copy === 1 ? 'true' : undefined}>
          {testimonials.map((review) => <article key={review.name} className="gp-testimonial-card flex min-h-[270px] flex-col rounded-lg border border-[#dce4d8] bg-[#fafbf8] p-6 sm:p-7">
            <div className="flex gap-1 text-[#668c4b]" aria-label="Example rating: 5 out of 5 stars">{Array.from({ length: 5 }, (_, index) => <Star key={index} className="h-4 w-4 fill-current" aria-hidden="true" />)}</div>
            <blockquote className="mt-6 flex-1 text-base font-medium leading-7 tracking-[-0.01em] text-[#273b2e]">“{review.quote}”</blockquote>
            <div className="mt-7 flex items-center gap-3 border-t border-[#e4ebe0] pt-5"><div aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8f0e2] text-xs font-semibold text-[#527647]">{review.name.split(' ').map((word) => word[0]).join('')}</div><div><p className="text-sm font-semibold text-[#23362a]">{review.name}</p><p className="mt-1 text-xs text-[#768678]">{review.role}</p></div></div>
          </article>)}
          </div>)}
          </div>
        </div>
        <p className="mt-3 text-xs text-[#788579]">Hover or focus to pause reviews.</p>
      </div>
    </section>

    <section id="faq" className="bg-[#f0f3ed] py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto grid max-w-[1440px] items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div data-reveal className="flex flex-col space-y-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">Good to know</p>
            <h2 className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">Questions? Start here.</h2>
            <p className="mt-5 text-sm leading-6 text-[#66746a]">Everything you need to know to begin building better partnerships.</p>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#d4dfd0] bg-white/75 p-5 shadow-[0_12px_32px_rgba(28,48,37,0.04)]">
            <svg
              viewBox="0 0 420 220"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-auto w-full"
              role="img"
              aria-label="Partner support and verification guide"
            >
              <rect x="6" y="6" width="408" height="208" rx="14" fill="#F8FAF6" stroke="#DCE5D7" />
              <circle cx="348" cy="64" r="44" fill="#E8F1E3" />
              <circle cx="348" cy="64" r="28" fill="#DCEACB" />
              <path
                d="M348 48C339.163 48 332 54.447 332 62.4C332 66.85 334.24 70.82 337.76 73.44L336 82L344.2 77.6C345.42 77.86 346.7 78 348 78C356.837 78 364 71.553 364 63.6C364 55.647 356.837 48 348 48Z"
                fill="#1C3025"
              />
              <circle cx="342" cy="63" r="2" fill="#DCEACB" />
              <circle cx="348" cy="63" r="2" fill="#DCEACB" />
              <circle cx="354" cy="63" r="2" fill="#DCEACB" />

              <rect x="28" y="32" width="238" height="56" rx="10" fill="#FFFFFF" stroke="#DCE5D7" />
              <rect x="42" y="46" width="28" height="28" rx="8" fill="#1C3025" />
              <path d="M51 60L55 64L62 56" stroke="#D9EFC4" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="82" y="49" width="120" height="8" rx="4" fill="#1C3025" />
              <rect x="82" y="64" width="152" height="6" rx="3" fill="#B5CDA7" />

              <rect x="28" y="104" width="268" height="84" rx="10" fill="#FFFFFF" stroke="#DCE5D7" />
              <rect x="44" y="120" width="96" height="8" rx="4" fill="#668C4B" />
              <rect x="44" y="137" width="212" height="6" rx="3" fill="#CBD8C6" />
              <rect x="44" y="150" width="180" height="6" rx="3" fill="#CBD8C6" />
              <rect x="44" y="166" width="84" height="12" rx="6" fill="#DCEACB" />
              <rect x="136" y="166" width="64" height="12" rx="6" fill="#EAF2E5" />

              <path
                d="M266 60H298C304.627 60 310 65.373 310 72V142C310 148.627 304.627 154 298 154H324"
                stroke="#88A878"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              <circle cx="348" cy="154" r="24" fill="#1C3025" />
              <path
                d="M348 143C343.8 143 340.5 145.8 340.5 149.2H344C344 147.6 345.7 146.3 347.9 146.3C350 146.3 351.6 147.5 351.6 149.1C351.6 150.5 350.6 151.3 349 152.2C347.2 153.2 346.3 154.3 346.3 156.4V157.4H349.7V156.7C349.7 155.4 350.4 154.7 352 153.8C353.8 152.7 355.2 151.3 355.2 148.9C355.2 145.4 352.1 143 348 143ZM346.2 160.3V163.8H349.8V160.3H346.2Z"
                fill="#D9EFC4"
              />
            </svg>
          </div>
        </div>
        <div className="border-t border-[#cbd5c7]">{questions.map(([question,answer]) => <details key={question} className="group border-b border-[#cbd5c7]"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-base font-semibold [&::-webkit-details-marker]:hidden">{question}<span className="text-2xl font-light group-open:rotate-45">+</span></summary><p className="max-w-2xl pb-6 text-sm leading-7 text-[#66746a]">{answer}</p></details>)}</div>
      </div>
    </section>

    <section className="overflow-hidden bg-[#e7efdf] py-20 text-[#16241f] sm:py-28">
      <div className="gp-section-container mx-auto max-w-[1440px]">
        <div data-reveal className="grid gap-12 lg:grid-cols-[1fr_0.42fr] lg:items-end lg:gap-20">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]"><span className="h-px w-8 bg-[#82a274]" /> For creators &amp; partners</p>
            <h2 className="mt-7 max-w-4xl text-4xl font-semibold leading-[1.04] tracking-[-0.05em] sm:text-5xl lg:text-6xl">Your influence can open <span className="text-[#668c4b]">new doors.</span></h2>
          </div>
          <div className="max-w-md border-t border-[#bbceb2] pt-6 lg:mb-1">
            <p className="text-base leading-7 text-[#596e5a]">Find brands that fit your audience, share what you love and follow the results you create.</p>
            <Link href="/register" className="gp-landing-cta mt-7"><span>Join as a partner</span><span className="gp-landing-cta-icon" aria-hidden="true"><ArrowUpRight className="h-4 w-4" /></span></Link>
          </div>
        </div>
        <div data-stagger className="mt-16 grid grid-cols-1 gap-4 border-t border-[#bbceb2] pt-6 sm:grid-cols-3 sm:gap-8 lg:mt-20">
          {['Discover the right brands', 'Share with your audience', 'Track your growth'].map((item, index) => <div key={item} className="flex items-center gap-3 text-sm font-medium text-[#405b42]"><span className="font-mono text-xs text-[#7d9b72]">0{index + 1}</span><span>{item}</span></div>)}
        </div>
      </div>
    </section>
  </>;
}
