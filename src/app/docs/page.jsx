import Link from 'next/link';
import BrandLogo from '@/components/ui/BrandLogo';
import { ArrowLeft, ArrowRight, BookOpen, Building2, Code2, Users } from 'lucide-react';

export const metadata = {
  title: 'Documentation | PartnerZee',
  description: 'Practical guides for PartnerZee companies, partners, and developers.',
};

const navigation = [
  ['start', 'Start here'], ['companies', 'For companies'], ['partners', 'For partners'],
  ['attribution', 'Links & attribution'], ['transactions', 'Transactions & commissions'],
  ['payouts', 'Payout records'], ['developers', 'Developer setup'], ['limitations', 'Current limitations'],
];

const sdkSnippet = `<script\n  src="https://YOUR_PARTNERZEE_ORIGIN/sdk/v1.js"\n  data-project-key="YOUR_PUBLISHABLE_KEY"\n  defer\n></script>`;
const sdkReadSnippet = `const attribution = window.PartnerZee?.getAttribution();\nconst referralCode = attribution?.code || null;\n// Send the code to your server for validation at checkout.`;
const eventSnippet = `POST /api/v1/s2s/conversions\nX-API-Key: YOUR_SERVER_SECRET\nX-PartnerZee-Signature: t=<unix_seconds>,v1=<hex_signature>\nContent-Type: application/json\n\n{\n  "eventId": "order_123",\n  "customerId": "customer_123",\n  "eventType": "purchase",\n  "paymentStatus": "paid",\n  "amountMinor": 118000,\n  "taxAmountMinor": 18000,\n  "currency": "INR",\n  "referralCode": "PARTNER_CODE"\n}`;

function Section({ id, eyebrow, title, children }) {
  return <section id={id} className="scroll-mt-8 border-t border-[#dce4d8] py-10 sm:py-12"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]">{eyebrow}</p><h2 className="mt-3 text-2xl font-semibold tracking-[-0.035em] text-[#16241f] sm:text-3xl">{title}</h2><div className="mt-5 space-y-4 text-sm leading-7 text-[#526259]">{children}</div></section>;
}
function Notice({ children }) {
  return <div className="rounded-xl border border-[#dfdfc9] bg-[#faf8ec] px-5 py-4 text-sm leading-6 text-[#665d3b]">{children}</div>;
}
function Code({ children }) {
  return <pre tabIndex={0} className="max-w-full overflow-x-auto rounded-xl bg-[#1c3025] p-5 text-xs leading-6 text-[#e2eddb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#668c4b]"><code>{children}</code></pre>;
}
function Steps({ items }) {
  return <ol className="space-y-3 pl-5 marker:font-semibold marker:text-[#668c4b] list-decimal">{items.map((item) => <li key={item} className="pl-1">{item}</li>)}</ol>;
}

export default function DocumentationPage() {
  return <div className="min-h-screen bg-[#f5f7f1] text-[#16241f]">
    <header className="border-b border-[#dce4d8] bg-[#f5f7f1]"><div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-5 sm:px-10 lg:px-16"><Link href="/" aria-label="PartnerZee home"><BrandLogo /></Link><Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[#405c42] hover:underline"><ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back to website</Link></div></header>
    <main id="main-content" className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-10 lg:px-16">
      <div className="max-w-4xl py-14 sm:py-20"><p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#668c4b]"><BookOpen aria-hidden="true" className="h-4 w-4" /> PartnerZee guides</p><h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.045em] sm:text-6xl">Build better partnerships, step by step.</h1><p className="mt-5 max-w-2xl text-base leading-7 text-[#627169]">Guidance for companies, partners and developers using the current PartnerZee workflows.</p></div>
      <div className="grid gap-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-20">
        <nav aria-label="Documentation sections" className="h-fit rounded-xl border border-[#dce4d8] bg-white p-5 lg:sticky lg:top-6"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#718370]">On this page</p><ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">{navigation.map(([id, label]) => <li key={id}><a className="block rounded-md px-3 py-2 text-sm text-[#415548] hover:bg-[#edf3e9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#668c4b]" href={`#${id}`}>{label}</a></li>)}</ul></nav>
        <div className="min-w-0 max-w-4xl">
          <Section id="start" eyebrow="Overview" title="Choose your path">
            <p>PartnerZee connects a company workspace with partners, referral attribution and company-reported transaction events. Use the guide that matches your role.</p>
            <div className="grid gap-3 md:grid-cols-3">{[[Building2, 'Companies', '#companies', 'Set up and manage a partner program.'], [Users, 'Partners', '#partners', 'Apply, share links and follow earnings.'], [Code2, 'Developers', '#developers', 'Connect browser attribution and server events.']].map(([Icon, title, href, copy]) => <a key={title} href={href} className="group rounded-xl border border-[#dce4d8] bg-white p-5 hover:border-[#8ca985] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#668c4b]"><Icon aria-hidden="true" className="h-5 w-5 text-[#668c4b]" /><span className="mt-4 flex items-center justify-between font-semibold text-[#16241f]">{title}<ArrowRight aria-hidden="true" className="h-4 w-4" /></span><span className="mt-2 block text-xs leading-5 text-[#627169]">{copy}</span></a>)}</div>
          </Section>
          <Section id="companies" eyebrow="Companies" title="Request a workspace and review partners">
            <Steps items={['Submit the company registration request and verify the business email OTP. A Super Admin reviews the verified request; approval alone does not create the workspace.', 'After approval, a Super Admin completes company and admin setup. The workspace remains inactive until the admin verifies their email with an OTP.', 'In Company → Applications, review partner requests. Set commission terms and assign a promo code when approving; incomplete setup can leave a partnership pending.', 'Use Customers and Conversions to review activity. Open Commission Management → Payout Obligations to manage payout requests.']} />
            <Notice>Account emails require a configured sender and running worker. A queued message is not proof of delivery. Company workspace setup is an administrative step.</Notice>
            <p><Link href="/#for-companies" className="font-semibold text-[#496a3f] underline">Request company registration</Link> · <Link href="/login" className="font-semibold text-[#496a3f] underline">Sign in</Link></p>
          </Section>
          <Section id="partners" eyebrow="Partners" title="Apply, share and follow progress">
            <Steps items={['Register as a partner and verify ownership of your email before signing in. If the email does not arrive, use the resend verification page.', 'Complete your profile, explore visible companies and submit a partnership application. The company reviews the request.', 'After approval and code setup, find your referral URL under Referral Links and your code under Promo Codes. Share only an active link or code.', 'Follow referred customers and company-reported events in Customers and Transactions. Review commission entries under Earnings and payout requests under Payouts.']} />
            <p><Link href="/register" className="font-semibold text-[#496a3f] underline">Register as a partner</Link> · <Link href="/resend-verification" className="font-semibold text-[#496a3f] underline">Resend verification</Link></p>
          </Section>
          <Section id="attribution" eyebrow="Referral links" title="How attribution works">
            <p>The JavaScript SDK reads referral codes from <code>?ref=</code>, <code>?pz_ref=</code>, <code>?gp_ref=</code> or <code>?referral=</code>, then requests attribution using the company’s publishable key. Attribution duration depends on company settings. The SDK stores attribution in browser storage and a first-party cookie when allowed by its consent flag.</p>
            <Notice>The SDK requires explicit consent: set <code>window.PartnerZeeConsent = true</code> before loading it, or call <code>window.PartnerZee.setConsent(true)</code> after consent is granted. Call <code>setConsent(false)</code> to clear local attribution; the SDK alone is not a complete consent-management system. Checkout discounts are not automatically applied: the company’s server must validate and apply any code.</Notice>
            <p>Browser signup context is unverified. A signed company-server signup is company-asserted; neither a browser key nor a signature independently proves a customer identity or payment.</p>
          </Section>
          <Section id="transactions" eyebrow="Activity & rewards" title="Understand events and commissions">
            <p>A company integration can send purchase, renewal, refund and cancellation events. Transactions display the company-reported payment status and processing status; the report is not independent gateway verification. A successfully processed eligible purchase or renewal may create a commission according to configured rules.</p>
            <p>Fixed commissions can apply to a completed purchase even when payable is zero; a zero-value reward remains locked until a company admin reviews and approves it using company order records. This review is not independent gateway verification. Percentage commissions use the payable amount less the actual invoice tax. The integration must send <code>taxAmountMinor</code> for a positive taxable or tax-free purchase (use 0 only if the invoice has no tax); missing tax is rejected.</p>
            <p>Commission entries can be pending during a configured hold, available, processing, paid or reversed. Availability and worker operation depend on configuration. Check Earnings and company Commissions for ledger entries rather than assuming every event creates a reward.</p>
            <Notice>Partial and multiple refunds, and refunds tied to paid or payout-linked commissions, require manual reconciliation. Failed or uncertain events must be reviewed; an automatic safe replay workflow is not available.</Notice>
          </Section>
          <Section id="payouts" eyebrow="Payouts" title="A record is not a settlement confirmation">
            <p>Partners can save supported payout details and request available balances; company admins review payout requests. A company can manually record payment details and a reference. “Manually recorded paid” reflects that record, not independently verified delivery of funds.</p>
            <p>Existing records without evidence are unverified. A provider-confirmed settlement flow has not been established. International bank details can be stored, but international payout execution is not yet available.</p>
          </Section>
          <Section id="developers" eyebrow="Developers" title="Connect your company integration">
            <Steps items={['A Super Admin must complete company setup. A company admin can access API Keys and SDK Integration in the company workspace.', 'Load the SDK on your site using the company publishable key. Set the consent flag before loading it and verify your site’s consent requirements.', 'Read referral context and send it to your backend. Your backend must validate coupon eligibility, authoritative order amounts and gateway outcomes.', 'Send authenticated server signup and conversion events. Use a unique, stable eventId per event and monitor responses and processing status.']} />
            <h3 className="pt-3 text-base font-semibold text-[#16241f]">1. Install the browser SDK</h3><Code>{sdkSnippet}</Code><Code>{sdkReadSnippet}</Code>
            <p>Replace the placeholders with your PartnerZee origin and publishable key. The publishable key is intended for browser use; keep the secret key server-side. <code>window.PartnerZee.trackSignup(customerId, extra)</code> submits browser context, which remains unverified.</p>
            <h3 className="pt-3 text-base font-semibold text-[#16241f]">2. Send company-server events</h3>
            <p>For <code>POST /api/v1/s2s/signup</code>, send a customer ID and relevant referral context. For a conversion, send the exact raw JSON body with <code>X-API-Key</code> and <code>X-PartnerZee-Signature</code>. The signature is HMAC-SHA256 over <code>timestamp + "." + rawBody</code>, using the secret API key; the header format is <code>t=&lt;unix_seconds&gt;,v1=&lt;hex_signature&gt;</code>. Requests outside the five-minute timestamp window are rejected.</p>
            <Code>{eventSnippet}</Code>
            <p>Amounts ending in <code>Minor</code> use the currency’s minor units. The example amount is ₹1,000 in paise. For refunds include the original paid event’s <code>originalEventId</code>; current reconciliation limits still apply. Keep the same event ID and body for a retry. A failed or processing event requires reconciliation, not a blind replay.</p>
            <Notice>Signed events authenticate the company integration, not the payment gateway. Verify payment and order details independently on your own server. Transaction-capable MongoDB is required for transaction-dependent operations; a standalone instance is rejected.</Notice>
            <p>For tenant-specific keys and examples, sign in and open Company → API Keys and SDK Integration. Test with isolated data before use.</p>
          </Section>
          <Section id="limitations" eyebrow="Before you rely on it" title="Known limits and operational checks">
            <ul className="list-disc space-y-2 pl-5"><li>Email verification needs working delivery infrastructure and a running worker.</li><li>Conversion, customer totals and ledger updates use a transaction, but attribution promotion and the complete ingestion flow are not fully atomic. Failure recovery and automated reconciliation remain incomplete.</li><li>No provider-confirmed payout integration or international payout execution has been established.</li><li>Partial or repeated refund automation is unavailable; review affected records manually.</li><li>Consent compliance, provider verification and historical data accuracy require independent review.</li></ul>
            <p>These guides describe the current project, not a promise of compatibility or feature parity with another platform.</p>
          </Section>
        </div>
      </div>
    </main>
    <footer className="bg-[#1c3025] px-5 py-8 text-sm text-white/75 sm:px-10 lg:px-16"><div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4"><span>PartnerZee documentation</span><div className="flex gap-5"><Link href="/" className="hover:text-white hover:underline">Home</Link><Link href="/login" className="hover:text-white hover:underline">Sign in</Link></div></div></footer>
  </div>;
}
