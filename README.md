# XPay

This repository is prepared for the Figma-based XPay mobile-first web app.

## One-time source import

The full application and its exported Figma screen assets are packaged in `xpay-source.tar.gz`.

Upload that exact archive to the repository root on the `main` branch and commit it. The GitHub Actions workflow at `.github/workflows/expand-source.yml` will automatically extract the 51 project files into the repository, remove the archive, and commit the expanded application source.

The archive includes the React/Vite app, the existing Figma-exported screen assets, Supabase client integration, SQL schema, and Vercel configuration.

## After extraction

Run:

```bash
npm install
npm run dev
```

For a production build:

```bash
npm run build
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the deployment environment after creating a Supabase project and applying `supabase/schema.sql`.

WhatsApp/SMS OTP delivery, external payment processing, and real lending/credit decisions are not enabled; these require provider and regulated-service integrations.
