# Sea Bounties — Architecture, Engineering Rules & Implementation Plan

> **Project**: Fresh-Catch Seafood Storefront & Intro Website (Karachi, Pakistan)  
> **Stack**: Next.js (App Router) · TypeScript (Strict) · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage, RLS) · Zod  
> **Status Legend**: `[ ]` Pending · `[/]` In Progress · `[x]` Completed

---

## 1. Non-Negotiable Engineering Rules

1. **Strict Separation of Concerns (One Responsibility Per File)**
   - **UI Components (`components/` & `features/*/components/`)**: Purely presentational JSX + styling. Zero raw `fetch`, zero Supabase calls, zero complex business logic.
   - **Custom Hooks (`features/*/hooks/use*.ts`)**: All client-side state, form state, optimistic updates, cart state, and event handlers live in dedicated `use*` hooks—never inline inside components.
   - **Services (`features/*/services/*.service.ts`)**: Pure business logic (pricing calculations, cut-yield rules, order orchestration, WhatsApp summary formatting).
   - **Repositories (`features/*/repositories/*.repository.ts`)**: Only layer allowed to talk to Supabase/PostgreSQL. Uses explicit column `select(...)`, never `SELECT *`, and always enforces `.limit()` / pagination to prevent memory bloat.
   - **Validators (`features/*/schemas/*.schema.ts`)**: Zod schemas for every form, Server Action, and API boundary.
   - **Types (`features/*/types/*.types.ts`) & Formatters (`lib/formatters/*.ts`)**: Dedicated files for domain types and PKR/weight/date formatting.
2. **Official Framework & Library Idioms**
   - **Next.js App Router**: React Server Components (RSC) by default. Add `'use client'` only at small interactive leaf components.
   - **SEO & Speed**: Use `generateMetadata()`, dynamic `sitemap.ts`, `robots.ts`, `JSON-LD` (`Product` + `LocalBusiness`), `next/image` with explicit dimensions, and `revalidateTag('daily-catch')` for instant morning catch updates.
   - **React / Next.js Forms**: Use Server Actions with `useActionState` and Zod validation.
   - **Design Patterns**: Repository Pattern (data access), Service Layer (domain rules), Strategy Pattern (delivery-zone fees & cut-type pricing), Idempotency Keys (checkout).
3. **High-Concurrency & Security Standards**
   - **Zero Overselling**: Order creation must execute inside an atomic PostgreSQL RPC (`create_order_atomic`) using row-level `UPDATE daily_batches SET remaining_grams = remaining_grams - $qty WHERE id = $id AND remaining_grams >= $qty` with `CHECK (remaining_grams >= 0)`.
   - **Zero Client Trust**: Never accept prices, totals, or delivery fees from the client. Recalculate everything server-side from authoritative DB rows inside the transaction.
   - **Idempotency**: Every checkout submission carries a client-generated `idempotency_key` (`UUID`) backed by a `UNIQUE` constraint on `orders.idempotency_key` so double-taps or network retries never create duplicate orders.
   - **RLS & Least Privilege**: Enable Supabase Row-Level Security on every table. Public can read active species/batches/zones; only authenticated admins can mutate catalog/batches.
4. **Inside-Out Bug Verification Rule**
   - Whenever a bug is found or a change is made, inspect **both** the internal implementation and **every external caller** (dependent hooks, services, repositories, Zod schemas, SQL RPCs, and UI components) before marking a step complete.

---

## 2. Target Folder Structure

```text
sea-bounties/
├── plan.md
├── supabase/
│   ├── migrations/
│   │   ├── 0001_initial_schema.sql      # Relational tables, constraints, indexes
│   │   ├── 0002_rls_policies.sql        # Row-Level Security policies
│   │   └── 0003_atomic_order_rpc.sql    # Concurrency-safe order & stock RPC
│   └── seed.sql                         # Karachi species, cuts, zones, sample catch
├── src/
│   ├── app/
│   │   ├── layout.tsx                   # Root layout, fonts, CartProvider, SEO defaults
│   │   ├── page.tsx                     # Intro + Today's Fresh Catch storefront
│   │   ├── catch/[slug]/page.tsx        # Fish detail page + JSON-LD Product schema
│   │   ├── checkout/page.tsx            # Karachi delivery & COD/WhatsApp checkout
│   │   ├── orders/[code]/page.tsx       # Order confirmation & tracking view
│   │   ├── admin/page.tsx               # Morning catch & order management
│   │   ├── sitemap.ts                   # Dynamic SEO sitemap
│   │   └── robots.ts                    # Search crawler rules
│   ├── features/
│   │   ├── catalog/
│   │   │   ├── types/catalog.types.ts
│   │   │   ├── schemas/catalog.schema.ts
│   │   │   ├── repositories/catalog.repository.ts
│   │   │   ├── services/pricing.service.ts
│   │   │   ├── hooks/useCatchConfigurator.ts
│   │   │   └── components/
│   │   │       ├── CatchCard.tsx
│   │   │       ├── CatchGrid.tsx
│   │   │       └── CatchConfigurator.tsx
│   │   ├── cart/
│   │   │   ├── types/cart.types.ts
│   │   │   ├── schemas/cart.schema.ts
│   │   │   ├── services/cart.service.ts
│   │   │   ├── hooks/useCart.ts
│   │   │   ├── context/CartContext.tsx
│   │   │   └── components/
│   │   │       ├── CartDrawer.tsx
│   │   │       └── CartItemRow.tsx
│   │   ├── orders/
│   │   │   ├── types/order.types.ts
│   │   │   ├── schemas/order.schema.ts
│   │   │   ├── repositories/order.repository.ts
│   │   │   ├── services/order.service.ts
│   │   │   ├── actions/createOrder.action.ts
│   │   │   ├── hooks/useCheckoutForm.ts
│   │   │   └── components/
│   │   │       ├── CheckoutForm.tsx
│   │   │       └── OrderSummaryCard.tsx
│   │   └── admin/
│   │       ├── schemas/admin.schema.ts
│   │       ├── actions/batch.action.ts
│   │       ├── hooks/useBatchForm.ts
│   │       └── components/
│   │           └── BatchManager.tsx
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.tsx
│   │   │   └── Footer.tsx
│   │   └── ui/
│   │       ├── Badge.tsx
│   │       └── Button.tsx
│   └── lib/
│       ├── supabase/
│       │   ├── server.ts
│       │   ├── client.ts
│       │   └── database.types.ts
│       ├── formatters/
│       │   ├── currency.ts
│       │   └── weight.ts
│       └── seo/
│           └── jsonld.ts
└── next.config.ts
```

---

## 3. Incremental Build Checklist

### Phase 1: Project Foundation & Configuration
- [x] Create `plan.md` with architecture rules, folder structure, and tracking checklist
- [x] Research & pin latest stable versions: Next.js 16.5.1, React 19.3.1, Tailwind CSS v4.1, Zod 4.6.7, `@supabase/ssr` 0.12.7, `@supabase/supabase-js` 2.119.2, `pnpm` 12.28.0
- [x] Configure `src/lib/formatters/currency.ts` (PKR) and `src/lib/formatters/weight.ts` (grams/kg)
- [x] Configure `src/lib/seo/structuredData.ts` (`Store` & `Product` JSON-LD builders)

### Phase 2: High-Concurrency Database Schema & Supabase Layer
- [x] Write `supabase/migrations/0001_initial_schema.sql` (`species`, `cut_options`, `species_cuts`, `daily_batches`, `delivery_zones`, `orders`, `order_items`) with FKs, `CHECK` constraints, and hot-path indexes
- [x] Write `supabase/migrations/0002_rls_policies.sql` (public read on active catalog/batches/zones, admin-only mutations)
- [x] Write `supabase/migrations/0003_atomic_order_rpc.sql` (`create_order_atomic` with deterministic lock ordering, atomic decrement, and idempotency key)
- [x] Write `supabase/seed.sql` (Karachi species: White Pomfret, Surmai, Red Snapper, Tiger Prawns; cuts; DHA/Clifton/PECHS/Gulshan/North Nazimabad/Saddar zones)
- [x] Create typed `src/lib/supabase/database.types.ts`, `server.ts`, and `client.ts`

### Phase 3: Catalog Feature (Storefront & Intro Landing)
- [x] `features/catalog/types/catalog.types.ts` & `schemas/catalog.schema.ts`
- [x] `features/catalog/repositories/catalog.repository.ts` (bounded queries, explicit column selection, `daily-catch` cache tag)
- [x] `features/catalog/services/pricing.service.ts` (weight + cut-fee calculation)
- [x] `features/catalog/hooks/useCatchConfigurator.ts` (weight & cut selection logic)
- [x] `features/catalog/components/CatchCard.tsx`, `CatchGrid.tsx`, `CatchConfigurator.tsx`
- [x] `app/page.tsx` (Hero intro + Today's Fresh Catch + Boat-to-Door + Delivery Zones)
- [x] `app/catch/[slug]/page.tsx` (Dynamic SEO metadata, JSON-LD, interactive configurator)
- [x] `app/sitemap.ts` & `app/robots.ts`

### Phase 4: Cart & Concurrency-Safe Checkout
- [x] `features/cart/types/cart.types.ts`, `schemas/cart.schema.ts`, `services/cart.service.ts`
- [x] `features/cart/context/CartContext.tsx` & `hooks/useCart.ts`
- [x] `features/cart/components/CartDrawer.tsx` & `CartItemRow.tsx`
- [x] `features/orders/types/order.types.ts`, `schemas/order.schema.ts`, `repositories/order.repository.ts`, `services/order.service.ts`
- [x] `features/orders/actions/createOrder.action.ts` (Zod v4 `z.flattenError` + idempotent atomic RPC + Next.js 16 `updateTag`)
- [x] `features/orders/hooks/useCheckoutForm.ts` & `components/CheckoutForm.tsx`, `OrderSummaryCard.tsx`
- [x] `app/checkout/page.tsx` & `app/orders/[code]/page.tsx` (with WhatsApp order confirmation link)

### Phase 5: Admin Morning-Catch Dashboard & Verification
- [x] `features/admin/schemas/admin.schema.ts`, `actions/auth.action.ts`, `actions/category.action.ts`, `actions/species.action.ts`, `actions/batch.action.ts`, `actions/upload.action.ts`
- [x] `src/proxy.ts` (Next.js 16 session refresh + `/admin` protection) & `src/lib/supabase/auth.ts` (`getClaims()` DAL verification)
- [x] `AdminDashboard.tsx` (Batches, Orders, Fish Species + Supabase Storage upload, Categories, Cut Styles, Karachi Zones, Slots & Banner tabs) + `/admin/login`
- [x] Storefront `CategorizedCatchSection.tsx` + `useCategoryFilter.ts`
- [x] `supabase/migrations/0005_storage_and_rate_limit.sql` (`catch-images` Storage bucket + `check_checkout_rate_limit` anti-COD-spam RPC) + `src/lib/security/rateLimit.ts` (Upstash Redis REST + Postgres fallback)
- [x] `supabase/migrations/0006_admin_delivery_zones_rls.sql` & `0007_cuts_slots_settings.sql` (Admin Karachi Zones, Cut & Cleaning Styles, Orders Dispatch, Dynamic Delivery Slots, and Storefront Harbor Banner/Status)
- [ ] Run `pnpm typecheck && pnpm lint && pnpm build` in your local terminal
- [ ] Connect `.env.local` to your Supabase project (use Supavisor transaction pooler in production) and push `supabase/migrations/*` (0001–0007) + `supabase/seed.sql`

---

## 4. Phase 6: Mobile-First UI/UX Revamp Plan

> **Core Principle**: The client operates primarily on **mobile** (and occasionally tablet). Zero horizontal x-axis scroll, native-app-like card lists on mobile (`< md`), scannable tables on tablet/desktop (`md+`), `Select` section switcher on mobile instead of cramped tabs, and `Dialog` / `Sheet` modals for Create & Edit flows instead of walls of inline forms.

- [x] **6.1 — Install `shadcn/ui` Primitives (`dialog`, `table`, `switch`)** and verify `dialog.tsx` imports `@/components/ui/Button`
- [x] **6.2 — `/admin` Shell & Morning Batches (`AdminDashboard.tsx`, `BatchManager.tsx`)**:
  - Mobile-first `Select` section switcher (`< md`) + clean pill nav (`md+`) — zero tab wrapping/overflow
  - 2x2 mobile / 4-col desktop KPI summary cards (Active Batches, Orders Today, Pending Dispatch, Store Status)
  - `+ Launch Batch` button opening a `Dialog` modal
  - Mobile native-app batch cards (`< md`) + desktop `Table` (`md+`) with `Switch` active toggle & Edit `Dialog`
- [x] **6.3 — `/admin` Orders (`OrderManager.tsx`)**:
  - Mobile-first order cards (`< md`) + desktop `Table` (`md+`) with status filter chips, 1-tap status `Select`, and Order Details `Dialog`
- [x] **6.4 — `/admin` Catalog & Logistics (`SpeciesManager.tsx`, `CategoryManager.tsx`, `CutManager.tsx`, `ZoneManager.tsx`, `SettingsManager.tsx`)**:
  - Move all Create & Edit forms into clean `Dialog` modals
  - Mobile card lists (`< md`) + desktop `Table` (`md+`) with `Switch` active toggles
  - Clean `SettingsManager` with `Switch` for Store Open/Closed and `Dialog` for Delivery Slots
- [x] **6.5 — Storefront Home & Navigation (`Navbar.tsx`, `Footer.tsx`, `src/app/page.tsx`, `CatchCard.tsx`, `CategorizedCatchSection.tsx`)**:
  - Premium split coastal hero with live morning harbor card + mobile-first spacing
  - Refined `CatchCard` with stock urgency indicator, clean image framing, and touch-friendly CTA
  - Cleaner `How It Works` & `Karachi Delivery Zones` mobile-friendly layouts
- [x] **6.6 — Catch Detail, Cart, Checkout & Order Confirmation (`/catch/[slug]`, `CartDrawer.tsx`, `CheckoutForm.tsx`, `/orders/[code]`)**:
  - Sticky mobile-friendly CTA / summary hierarchy, grouped checkout sections, and crisp receipt-style order tracking card

---

## 5. Phase 7: Zero-Friction Admin UX & Agentic AI Layer

- [x] **7.1 — Remove Technical Fields (`slug`, `sortOrder`) & Add Search/Sort/Filter across `/admin`**:
  - Auto-generate `slug` and `sortOrder` server-side so mobile admins never type technical fields
  - Add Search, Sort & Filter controls to Batches, Orders, Species, Categories, Cuts & Zones
- [x] **7.2 — Provider-Agnostic AI Engine (`Gemini` Primary + `Groq` Fallback) & Rate Limiting**:
  - Zero-dependency `src/lib/ai/provider.ts` supporting `GEMINI_API_KEY` with automatic failover to `GROQ_API_KEY`
  - Add `'ai_support'` and `'ai_admin'` scopes to `src/lib/security/rateLimit.ts`
- [x] **7.3 — Harbor Admin AI Copilot (`/api/ai/admin` + `AdminCopilotSheet` + Species Auto-Fill)**:
  - Natural-language command bar inside `/admin` with 1-tap confirmation cards (launch batches, update order status, toggle store)
  - 1-tap **AI Auto-Fill** inside `SpeciesFormDialog` from just the fish name
- [x] **7.4 — Customer Support Catch Concierge (`/api/ai/support` + `SupportConciergeSheet`)**:
  - Read-only floating mobile chat sheet grounded in live inventory, Karachi delivery zones, dish recommendations, and safe order status lookup

---

## 6. Phase 8: Voice Mode, Proactive PWA Push & Interactive UI Polish

- [x] **8.1 — Global Interactive UI Polish**:
  - Audit `Button`, `TabsTrigger`, `Switch`, `Checkbox`, `Select`, and clickable chips for `cursor-pointer`, `disabled:pointer-events-none`, `disabled:cursor-not-allowed`, and high-contrast `data-active:hover` states
- [x] **8.2 — Urdu / English Self-Correcting Voice Mode (`/api/ai/voice` + `useVoiceRecorder`)**:
  - Mobile-safe `MediaRecorder` hook + Gemini native audio primary + Groq `whisper-large-v3-turbo` fallback
  - Wire mic button into `AdminCopilotSheet` and `SupportConciergeSheet`
- [x] **8.3 — Copilot Multi-Batch & `suggestedCutIds` Auto-Check**:
  - Support launching multiple batches in one command and auto-checking suggested cuts in `SpeciesFormDialog`
- [x] **8.4 — PWA Web Push & Proactive Catch Alert Engine (SQL First, AI Second)**:
  - `0008_pwa_push_and_customer_prefs.sql`, `manifest.webmanifest`, `sw.js`, `/api/push/subscribe`, `/api/ai/proactive-alerts`, `CatchAlertPrompt`, and GitHub Actions morning cron
- [x] **8.5 — Route Skeletons (`loading.tsx`) & Top Navigation Progress Bar**:
  - Add `shadcn` `skeleton`, coastal `NextTopLoader`, and layout-matched `loading.tsx` skeletons across `/`, `/catch/[slug]`, `/checkout`, `/orders/[code]`, and `/admin`

---

## 7. Phase 9: IP Security, Bot Verification & AI Threat Defense

> **Why No Naive Honeypot**: Modern Playwright/Puppeteer and AI-driven bots inspect computed CSS visibility and skip hidden fields. Instead, bot verification relies on **Cloudflare Turnstile** + **HMAC-signed server timing tokens** + **cross-scope behavioral rate limits**, with **AI Threat Triage** acting only on abuse events.

- [x] **9.1 — Database Schema, RLS & `O(1)` Hot Path (`0012_ip_security_bans.sql`)**:
  - Extend `public.checkout_rate_limits` with `ip_address`, `scope`, `strike_count`, `last_blocked_at`, and `updated_at`
  - Create `public.blocked_ips` (`ip_address` PK, `reason`, `banned_by` in `'ai' | 'admin' | 'system'`, `strikes`, `is_active`, `banned_at`, `expires_at`, `updated_at`) with admin-only RLS
  - Update `check_checkout_rate_limit` RPC to block actively banned IPs immediately (`O(1)`), increment `strike_count` on breach, and auto-ban at `strike_count >= 3` as a deterministic fallback (skipping `ai_alert_lock` and `'local'`/`'unknown-ip'`)
  - Register `checkout_rate_limits` & `blocked_ips` in `src/lib/supabase/database/security.tables.ts` + `database.types.ts`, and include `public.blocked_ips` in `supabase/seed.sql` `TRUNCATE`
- [x] **9.2 — Modern Bot Verification (Cloudflare Turnstile + HMAC Timing Token)**:
  - Add **Cloudflare Turnstile** widget to Checkout (with server-side `siteverify` check when `TURNSTILE_SECRET_KEY` is set, and clean dev fallback when unset)
  - Add server-issued **HMAC-signed form timing token** (`formIssuedAt`) to detect sub-1.5s automated submissions or replayed/forged tokens
- [x] **9.3 — Behavioral AI Threat Triage (`ipThreatAi.ts` + `security.prompts.ts`)**:
  - Trigger `gemini-3.5-flash-lite` (`generateValidatedAiJson`) **only** on abuse events (rate-limit breach, Turnstile failure, or timing anomaly)—zero AI cost on normal traffic
  - Evaluate cross-scope strike history (`checkout`, `admin_login`, `payment_proof`, `ai_support`, `push_subscribe`), User-Agent, and failure reason to decide `warn` vs `ban` (timed hours or permanent) with a human-readable `reason`
  - Wire non-blocking AI triage into `src/lib/security/rateLimit.ts` (skipping `ai_alert_lock` and `'local'`)
- [x] **9.4 — Harbor Console Security Tab (`SecurityManager.tsx`)**:
  - Add `security.repository.ts`, `security.action.ts`, `banIpSchema`/`unbanIpSchema` in `admin.schema.ts`, `'security'` tab in `useAdminTabs.ts`, `AdminDashboard.tsx`, and `src/app/admin/page.tsx`
  - Display banned & flagged IPs, strike counts, `banned_by` badge (`ai` / `system` / `admin`), AI ban reason, manual IP ban dialog, and 1-click **Unban**
  - Keep every `src/` file under the 400-line ESLint limit

---

## 8. Phase 10: Event-Driven Payment Verification & Ledger Reconciliation

> **Core Architecture**: Treat customer screenshots as a **claim**, never as final proof. Vision AI extracts structured fields + confidence (`0`/`O` review support), while **deterministic server code** enforces fraud guardrails and performs **2-way event-driven matching** against an `incoming_payments` ledger populated by bank/wallet credit alert webhooks (zero polling).

- [ ] **10.1 — Database Schema, Deduplication & Audit Trail (`supabase/migrations/0017_payment_verification_ledger.sql`)**:
  - Extend `orders` with `payment_proof_hash TEXT`, `claimed_provider TEXT`, `claimed_transaction_id TEXT`, `claimed_amount_pkr INTEGER`, `claimed_receiver TEXT`, `claimed_paid_at TIMESTAMPTZ`
  - Add `UNIQUE` partial index on `(claimed_provider, claimed_transaction_id)` (`WHERE claimed_transaction_id IS NOT NULL`) and index on `payment_proof_hash` so no screenshot or TID can ever be reused across orders
  - Create `incoming_payments` table (`id`, `provider`, `amount_pkr`, `transaction_id`, `sender_name`, `sender_account`, `receiver_account`, `received_at`, `raw_source`, `matched_order_id REFERENCES orders(id)`) with `UNIQUE(provider, transaction_id)` for idempotent webhook ingestion
  - Create `payment_verification_logs` table for immutable audit history (`order_id`, `actor`, `event_type`, `payload`, `created_at`)
  - Register new tables & columns in `src/lib/supabase/database.types.ts`
- [ ] **10.2 — Structured AI Extraction + Auto-Fill UX (`receipt.prompts.ts`, `PaymentInstructionsCard.tsx`)**:
  - Upgrade `buildReceiptVerificationPrompt` to return `isReceipt`, `provider`, `detectedAmountPkr`, `transactionId`, `receiverAccount`, `receiverTitle`, `paidAt`, `confidence` (`high | medium | low`), and `summary`
  - Compute SHA-256 hash of uploaded screenshot in `POST /api/orders/payment-proof` before saving; block/flag duplicate image hashes immediately
  - Auto-fill extracted `TID`, `amount`, and `provider` in `PaymentInstructionsCard.tsx` (highlighting low-confidence fields) so customers confirm or fix typos (`0`/`O`, `1`/`I`) without manual typing by default
- [ ] **10.3 — Deterministic Matching Engine (`src/features/orders/services/paymentMatcher.service.ts`)**:
  - **Hard flag (`needs_review`)**: Duplicate SHA-256 hash, already-claimed `transaction_id`, amount mismatch (`!= totalPkr`), or clearly mismatched receiver (checked via last-4 digits OR normalized `accountTitle` so masked IBANs still pass)
  - **Auto-match (`paid`)**: Matching `(transaction_id, amount_pkr)` exists in `incoming_payments` with `matched_order_id IS NULL` → atomically link ledger row + mark order `paid` + trigger push notification (`OrderLiveSync` updates `/orders/[code]` live)
  - **Event wait (`ai_verified`)**: Claim & receiver checks pass, waiting for bank alert webhook
- [ ] **10.4 — Inbound Bank/Wallet Alert Webhook (`POST /api/webhooks/incoming-payment`)**:
  - Secured by `INCOMING_PAYMENT_WEBHOOK_SECRET` HMAC/header verification
  - Per-provider email/alert parsers (Meezan, HBL, UBL, NayaPay, SadaPay, JazzCash, Easypaisa) + admin alert if an unknown format fails to parse
  - Inserts into `incoming_payments` idempotently and immediately runs `matchPaymentForLedgerRow()` against waiting `orders` (`payment_status IN ('proof_submitted', 'ai_verified')`)
- [ ] **10.5 — Admin Reconciliation View (`OrderDetailDialog.tsx`, `OrderManager.tsx`)**:
  - Display extracted claim fields, confidence indicators, and matched/candidate `incoming_payments` rows beside the screenshot
  - Highlight stale `ai_verified` orders (>30 mins without bank alert) and provide 1-click Confirm Paid / Reject Proof with audit logging
- [ ] **10.6 — Future Gateway / Raast P2M Upgrade Path**:
  - Plug PayFast / Safepay / Raast P2M dynamic order-reference webhooks into `incoming_payments` + `matchPaymentForLedgerRow()` to phase out screenshots completely

