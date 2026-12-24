'use client';

import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/api-client';
import { getPublicAppUrl } from '@/lib/app-url';
import { Card } from '@/components/ui';
import Link from 'next/link';

export default function CompanyIntegrationsPage() {
  const { data: keysData } = useQuery({
    queryKey: ['company', 'api-keys'],
    queryFn: () => apiRequest('/api/companies/api-keys'),
  });

  const activeKey = (keysData?.items || []).find((k) => k.isActive)?.publishableKey || 'pk_live_xxxxxxxxx';
  const appOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://affiliate-partner-six.vercel.app';
  const fallbackOrigin = getPublicAppUrl();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
          SDK &amp; Server-to-Server Integration
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Install the GrowPartner tracking script and send HMAC-signed company server events. <Link href="/docs#developers" className="font-semibold underline">Read the documentation</Link>.
        </p>
      </div>

      <div className="space-y-4">
        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">1. Install JavaScript Tracking SDK</h3>
          <p className="text-xs text-slate-500">
            Add this snippet inside your website &lt;head&gt; tag. It automatically captures{' '}
            <code>?ref=</code> parameters and stores first-party attribution. Set <code>window.GrowPartnerConsent</code> before loading the SDK; tracking is disabled until consent is explicitly granted.
          </p>
          <p className="text-xs leading-5 text-slate-500">For percentage commissions, include the invoice tax already contained in the payable amount as taxAmountMinor (paise for INR). Send 0 only when the invoice has no tax. Fixed commissions can apply to zero-value purchases, which remain locked pending order verification.</p>
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100">{`<script
  src="${appOrigin}/sdk/v1.js"
  data-project-key="${activeKey}"
  data-fallback-api-base="${fallbackOrigin}"
  defer
></script>`}</pre>
          <p className="text-xs leading-5 text-slate-500">The configured attribution window controls how long the SDK stores the referral code. To auto-apply it at checkout, read the saved code and send it to your own checkout server for coupon validation and pricing. The SDK does not apply discounts itself.</p>
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100">{`const attribution = window.GrowPartner?.getAttribution();
const referralCode = attribution?.code || null;
// Pass referralCode to your checkout server and validate it there.`}</pre>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">2. Track Customer Signup (Browser SDK or S2S)</h3>
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100">{`// Browser SDK:
window.GrowPartner?.trackSignup("CUSTOMER_123", { email: "user@example.com", name: "User Name" });

// Or S2S (signed with X-API-Key + X-GrowPartner-Signature):
POST ${appOrigin}/api/v1/s2s/signup
Body: { "customerId": "CUSTOMER_123", "referralCode": "RAHUL20", "email": "user@example.com", "name": "User Name", "currentPlan": { "id": "FREE", "name": "Free Plan" } }`}</pre>
        </Card>

        <Card className="p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-950">
            3. Server-to-Server Conversion &amp; Login Webhooks (HMAC-SHA256)
          </h3>
          <p className="text-xs text-slate-500">
            Sign the raw JSON payload with your Secret API Key: <code>X-GrowPartner-Signature: t=&lt;unix_ts&gt;,v1=&lt;hmac_sha256(secret, ts + &quot;.&quot; + rawBody)&gt;</code>
          </p>
          <p className="text-xs leading-5 text-slate-500">A signed event authenticates the company integration; it does not independently verify payment with a gateway. Verify orders and payment status on your server. Partial and repeated refunds require manual reconciliation.</p>
          <pre className="overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-100">{`POST ${appOrigin}/api/v1/s2s/conversions
Headers:
  X-API-Key: sk_live_...
  X-GrowPartner-Signature: t=1700000000,v1=<hex_hmac_sha256>
Body:
{
  "eventId": "PAYMENT_123",
  "customerId": "CUSTOMER_123",
  "eventType": "purchase",
  "paymentStatus": "paid",
  "amountPaid": 1180,
  "taxAmountMinor": 18000,
  "originalPriceMinor": 147500,
  "discountMinor": 29500,
  "currency": "INR",
  "couponCode": "RAHUL20",
  "plan": { "id": "YEARLY", "name": "Yearly Plan", "billingCycle": "yearly" }
}

POST ${appOrigin}/api/v1/s2s/logins
Body:
{ "eventId": "LOGIN_123", "customerId": "CUSTOMER_123", "eventType": "login", "occurredAt": "2026-12-21T10:00:00.000Z", "affiliateCode": "RAHUL20" }`}</pre>
        </Card>
      </div>
    </div>
  );
}
