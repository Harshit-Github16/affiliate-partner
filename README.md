# GrowPartner — Affiliate & Influencer Partnership Management SaaS

GrowPartner is a multi-tenant affiliate and influencer partnership management application built with Next.js App Router (`src/`). Production readiness requires the security, payment and operational work described in the product roadmap.

See [Product documentation and roadmap](docs/PRODUCT_ROADMAP.md) for current capabilities, known gaps, integration boundaries and planned releases.

## Tech Stack
- **Frontend**: Next.js (App Router, JS/JSX), Tailwind CSS, TanStack Query, React Hook Form, Zod, Recharts, Lucide React, Framer Motion
- **Backend**: Next.js Route Handlers (Node.js runtime), MongoDB + Mongoose, Redis, BullMQ
- **Security**: Argon2id password hashing, HTTP-only session cookies, TOTP MFA (RFC 6238), AES-256-GCM encryption for payout bank/tax credentials & signing secrets, HMAC-SHA256 S2S verification, replay protection, rate limiting, and audit logging

## Quick Start

1. **Configure Environment**
   Copy `.env.example` to `.env.local` and set `MONGODB_URI`, `REDIS_URL`, `AUTH_SECRET`, and a 32-byte hex `ENCRYPTION_KEY`:
   ```bash
   cp .env.example .env.local
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Seed Initial Super Admin**
   ```bash
   npm run seed
   ```
   Seeded Super Admin account:
   - **Super Admin**: `admin@gmail.com` / `12345678`

4. **Run Development Server & Background Worker**
   ```bash
   npm run dev
   # In a separate terminal for BullMQ email & commission maturity jobs:
   npm run worker
   ```

5. **Run Automated Tests & Production Build**
   ```bash
   npm test
   npm run build
   ```

## Tracking Integration

### 1. Website JavaScript SDK
```html
<script
  src="https://your-domain.com/sdk/v1.js"
  data-project-key="pk_live_xxxxxxxxx"
  defer
></script>
```
Exposes `window.GrowPartner.getAttribution()`, `window.GrowPartner.applyPromoCode(code)`, `window.GrowPartner.validateCode(code)`, and `window.GrowPartner.trackSignup(customerId, extra)`.

### 2. Signup Tracking API
`POST /api/v1/tracking/signup` with `X-Project-Key: pk_live_...` (or `X-API-Key: sk_live_...`)

### 3. S2S Conversion Webhook
`POST /api/v1/s2s/conversions` with:
- `X-API-Key: sk_live_...`
- `X-GrowPartner-Signature: t=<unix_timestamp>,v1=<hmac_sha256(secretKey, timestamp + "." + rawBody)>`
# affiliate-partner
