# XPay Web App

A mobile-first web implementation of the supplied XPay Figma prototype. The original exported Figma PNG screens are used as the visual layer, and the original bottom-navigation/action-bar exports are reused as-is. Interactive hit areas and transparent form inputs are layered over those exports. This is a design-to-code implementation, not a redesign.

## Fidelity rules

- Original 402 px screen exports are retained in `public/screens/`.
- Original exported navigation and purchase action bars are retained in `public/chrome/`.
- On desktop, the mobile app remains centered at its original width.
- On small screens, the same mobile UI fills the viewport.
- UI text, layout, color, typography, card treatment, and navigation are not reimagined.

## Included prototype flows

- Login, registration, T&C, OTP demo flow.
- Home dashboard, deals, featured Elden Ring product, installment selection (2x/3x/4x/6x), PIN confirmation, and payment-result screens.
- Profile, security, spending limit, notifications, calendar, and transaction history.
- PayLater application steps: identity, financial details, and application review.
- Supabase Auth integration, PostgreSQL tables, row-level security, and an atomic transaction/schedule RPC.

## Run locally

Requirements: Node.js 20.19+ or 22.12+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

With blank Supabase environment variables, the app enters browser-local demo mode. Register a demo account and use `1234` on the OTP screen. Demo accounts and demo transactions stay in the current browser and are not production authentication or shared database records.

## Supabase setup

1. Create a Supabase project.
2. Run the complete `supabase/schema.sql` in the Supabase SQL Editor.
3. Copy the project URL and publishable/anon key into `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

4. For the current Figma prototype flow, disable Supabase email confirmations during the first integration test. Supabase's built-in email OTP is six digits by default, while the supplied XPay OTP screen is four digits. The WhatsApp/SMS OTP choice in the Figma flow therefore needs a matching SMS/WhatsApp provider integration before it can be used as a real delivery channel. Do not claim that WhatsApp or SMS delivery is active until that provider is configured.
5. Restart the Vite server after changing environment variables.

The transaction RPC derives the user from `auth.uid()`, stores the transaction and repayment schedule in one database operation, and uses row-level security for user-owned records. Payment processing and credit approval are simulations only. No real lender or payment gateway is connected.

## Vercel deployment

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

`vercel.json` is included for the SPA rewrite. Connect the GitHub repository to Vercel after the full source and `public/` assets have been pushed.

## Current integration boundaries

- Payment result and installment creation are prototype ledger actions, not real money movement.
- Credit eligibility and PayLater approval are not evaluated by a lender.
- Google sign-in, WhatsApp/SMS delivery, biometric login, camera capture, and payment methods need separately configured providers.
- Only the featured Elden Ring product has a complete exported product-detail screen. Other products remain displayed in the original deals export and are not given invented detail designs.
