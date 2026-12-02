# Push the complete XPay source to GitHub

The repository currently needs the complete source folder and the exported Figma PNG assets. Keep the `public/screens/` and `public/chrome/` folders intact; they contain the original Figma screen exports used by the app.

## Windows PowerShell

1. Download and extract `xpay-web-source.zip`.
2. Open PowerShell in the extracted folder (the folder containing `xpay-app`).
3. Clone the already-created repository, then copy the complete app into it:

```powershell
git clone https://github.com/Badawi1306/xpay.git xpay-github
robocopy .\xpay-app .\xpay-github /E /XD node_modules dist /XF .env .env.local
Set-Location .\xpay-github
git add .
git commit -m "Build XPay mobile web app from Figma prototype"
git push origin main
```

If Git says there is nothing to commit, check that the `robocopy` command copied hidden files such as `.gitignore` and `vercel.json`. Never copy `.env` or `.env.local` into GitHub.

## Run and deploy

```powershell
npm install
npm run dev
npm run build
```

Then import `Badawi1306/xpay` into Vercel with `npm run build` and `dist` as the output directory. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings. Apply `supabase/schema.sql` to the Supabase project before testing database-backed transactions.
