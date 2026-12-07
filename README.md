# YUGA DIGITAL

Premium purple React + Vite starter with Supabase email/password authentication, signup, sign-in, logout, and a JWT-verified protected dashboard.

## 1. Requirements

- Node.js 20.19+ (or 22.12+)
- npm
- The Supabase project created for YUGA DIGITAL

## 2. Install

```bash
npm install
```

## 3. Configure Supabase

Copy `.env.example` to `.env.local` and set:

```env
VITE_SUPABASE_URL=https://xnurtsewzezzjnlwuncj.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```

Use the publishable key from the Supabase project. Never put a `service_role` or secret key in a Vite environment variable.

## 4. Configure Auth URLs

In Supabase Dashboard → Authentication → URL Configuration:

- Site URL: `http://localhost:5173`
- Add Redirect URL: `http://localhost:5173/**`

Before production, change Site URL and add your deployed domain's redirect URL.

Email confirmation may be enabled. If so, users need to click the confirmation link before signing in. For production email delivery, configure a custom SMTP provider.

## 5. Run

```bash
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## 6. Build

```bash
npm run build
npm run preview
```

## Security notes

- The dashboard route uses `supabase.auth.getClaims()` to verify the JWT before rendering protected UI.
- A client-side route guard is not a substitute for database authorization. Enable Row Level Security on every exposed table and add ownership-aware policies before storing private customer or business data.
- The publishable key is intended for browser use. Never expose a Supabase secret or `service_role` key.
- This starter does not create business tables or public user profiles. Signup stores the display name in Supabase Auth user metadata only; do not use user-editable metadata for authorization decisions.
