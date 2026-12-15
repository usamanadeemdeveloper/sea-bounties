# Sea Bounties Karachi

Fresh-catch seafood storefront and Harbor Admin Console for Karachi, built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, and Supabase.

## Features

- **Live Morning Catch Catalog:** Browse wild-caught seafood batches by category, search, and sort, with real-time stock snapshots, weight selection, and cut-style customization.
- **Trilingual Storefront (`en` / `ur` / `roman`):** Seamless switching between English, Urdu (full RTL layout), and Roman Urdu, including localized catalog content.
- **Checkout & Order Tracking:** Karachi delivery-zone pricing, delivery time slots, Cash on Delivery & bank/wallet proof-of-payment uploads with AI receipt verification, and live order status polling.
- **AI Concierge & Voice Input:** Customer seafood concierge (`/concierge` and slide-over sheet) plus an Admin Copilot in the Harbor Console, both supporting voice transcription.
- **Harbor Admin Console (`/admin`):** Manage morning catch batches, orders, species, categories, cut styles, Karachi delivery zones, payment methods, delivery slots, store banner, admin team, and IP/bot security.
- **Web Push & Security:** Push notifications for catch alerts, Cloudflare Turnstile protection, rate-limit strike tracking, and automated/manual IP banning.

## Tech Stack

- **Framework:** Next.js 16 (App Router) & React 19
- **Language:** TypeScript 5 (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`)
- **Styling & UI:** Tailwind CSS 4, `@base-ui/react`, `lucide-react`, `sonner`
- **Backend & Auth:** Supabase (`@supabase/ssr`, `@supabase/supabase-js`, PostgreSQL + RLS)
- **Validation:** Zod 4
- **Package Manager:** `pnpm` (`pnpm@12.28.0`)

## Getting Started

### 1. Install dependencies

```bash
pnpm install
```

### 2. Configure environment variables

Create `.env.local` in the project root with your Supabase, Turnstile, VAPID, and AI keys:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_TURNSTILE_SITE_KEY=your_turnstile_site_key
TURNSTILE_SECRET_KEY=your_turnstile_secret_key

NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key

GEMINI_API_KEY=your_gemini_api_key

# Optional: addresses that are never warned or blocked (comma separated)
SECURITY_ALLOWLIST_IPS=
```

> **Note:** Without Supabase credentials, the storefront and Harbor Console fall back to demo mode for local UI exploration.

### 3. Apply database migrations

Run the SQL migrations in `supabase/` in numerical order (`0001_initial_schema.sql` through `0016_species_category_check.sql`), followed by `supabase/seed.sql` if seeding initial catalog data.

### 4. Run locally

```bash
pnpm dev
```

## Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Start the Next.js development server |
| `pnpm build` | Build the production bundle |
| `pnpm start` | Start the production server |
| `pnpm lint` | Run ESLint across the repository |
| `pnpm typecheck` | Run TypeScript type-checking (`tsc --noEmit`) |

## Documentation

For a detailed breakdown of the layered architecture, folder conventions, data flow diagrams, and React/Next.js rendering boundaries, see [ARCHITECTURE.md](./ARCHITECTURE.md).
