# Sea Bounties — Architecture & Engineering Guide

This document explains how **Sea Bounties** is organized, how data flows end-to-end, and the rules contributors must follow to keep the codebase predictable, modular, and free of React/Next.js rendering pitfalls.

---

## 1. High-Level Architectural Style

Sea Bounties uses a **Feature-Sliced Layered Architecture**:

1. **Vertical Slices by Domain (`src/features/*`):** Each business domain (`admin`, `ai`, `auth`, `cart`, `catalog`, `home`, `notifications`, `orders`) owns its own components, hooks, actions, services, repositories, schemas, types, constants, and pure helpers.
2. **Strict Horizontal Layering (Spring-Boot Style):** Entry points never query the database directly. Every request flows strictly downward:

```mermaid
flowchart LR
  UI["UI Component / Form"] --> Entry["Entry Point (route.ts / *.action.ts / page.tsx)"]
  Entry --> Service["Service Layer (*.service.ts)"]
  Service --> Repo["Repository Layer (*.repository.ts)"]
  Repo --> Query["Centralized Query Helpers (src/lib/supabase/query.ts)"]
  Query --> DB[("Supabase PostgreSQL")]
```

### Layer Responsibilities

| Layer | Location | Responsibility | Forbidden |
| :--- | :--- | :--- | :--- |
| **Entry Point** | `src/app/**/route.ts`, `src/app/**/page.tsx`, `src/features/*/actions/*.action.ts` | Parse/validate input (Zod), check auth/CSRF/rate limits, call a service, return HTTP JSON / `ActionState` / `revalidatePath`. | Direct `supabase.from(...)` calls, raw SQL, business calculations. |
| **Service** | `src/features/*/services/*.service.ts` | Orchestrate business rules, pricing, AI prompts, notifications, and multi-repository transactions. | JSX, Next.js `cookies()`/`headers()` UI concerns, direct `supabase.from(...)`. |
| **Repository** | `src/features/*/repositories/*.repository.ts` | Execute table reads/writes via `src/lib/supabase/query.ts` (`fetchOrderedTable`, `fetchSingleRow`, `insertRow`, `updateById`, `upsertRow`, `unwrapOrThrow`) and map rows to domain types. | Business rules, UI formatting, HTTP response construction. |
| **Query Core** | `src/lib/supabase/query.ts` | Single source of truth for Supabase client selection (`public`, `server`, `admin`), error normalization via `toAppError`, and null-safe unwrapping. | Domain-specific logic. |

---

## 2. Directory Structure

```text
src/
├── app/                         # Next.js App Router (pages, layouts, API routes)
│   ├── (store)/                 # Public customer storefront route group
│   │   ├── catch/[slug]/        # Species detail & configurator page
│   │   ├── checkout/            # Checkout flow
│   │   ├── concierge/           # Full-page AI seafood concierge
│   │   ├── login/               # Customer login
│   │   ├── my-orders/           # Authenticated customer order history
│   │   ├── orders/[code]/       # Order confirmation & live status tracking
│   │   └── reset-password/      # Customer password reset
│   ├── admin/                   # Harbor Admin Console & admin auth pages
│   ├── api/                     # Thin REST route controllers
│   │   ├── ai/                  # admin, support, voice, proactive-alerts
│   │   ├── catalog/stock/       # Live catch stock polling endpoint
│   │   ├── orders/              # [code]/status & payment-proof upload
│   │   └── push/subscribe/      # Web Push subscription registration
│   └── auth/callback/           # OAuth & recovery callback route
├── components/                  # Cross-feature UI primitives & layout
│   ├── layout/                  # Navbar, Footer
│   ├── security/                # TurnstileWidget
│   ├── seo/                     # JsonLd structured data
│   └── ui/                      # Base UI primitives (Button, Card, Dialog, Table, etc.)
├── features/                    # Domain-sliced vertical modules
│   ├── admin/                   # Harbor Console, security, team, admin auth
│   ├── ai/                      # Customer concierge, Admin copilot, voice recorder
│   ├── auth/                    # Customer auth, phone/email forms, path sanitization
│   ├── cart/                    # CartContext, CartDrawer, cart pricing service
│   ├── catalog/                 # Species, batches, cuts, zones, live stock
│   ├── home/                    # Landing hero, harbor pulse, how-it-works
│   ├── notifications/           # Web push alerts & order notifications
│   └── orders/                  # Checkout, order creation, live polling, payment proof
└── lib/                         # Shared infrastructure (ai, config, errors, i18n, security, seo, supabase)
```

Inside each feature module (`src/features/<domain>/`), files are separated by role:
- `components/` — Purely presentational JSX.
- `hooks/` — `'use client'` custom hooks (`use*`) encapsulating component state, `useActionState`, polling, and memoized selectors.
- `actions/` — `'use server'` Server Actions.
- `services/` — Pure business logic and orchestration.
- `repositories/` — Supabase data access via `src/lib/supabase/query.ts`.
- `schemas/` — Zod input/output schemas.
- `types/` — TypeScript interfaces and domain types.
- `constants/` — Static configuration arrays and lookup maps.
- `lib/` — Pure domain formatters and utility functions.

---

## 3. End-to-End Request Flows

### A. Storefront Checkout & Order Creation

```mermaid
sequenceDiagram
  actor Customer
  participant UI as "CheckoutForm (Client)"
  participant Hook as "useCheckoutForm (Hook)"
  participant Action as "createOrderAction (Server Action)"
  participant Repo as "order.repository.ts"
  participant Alerts as "proactiveAlerts & Notifications"
  participant DB as "Supabase DB"

  Customer->>UI: "Submit order form"
  UI->>Hook: "formAction(FormData)"
  Hook->>Action: "POST Server Action"
  Action->>Action: "Validate Zod + Turnstile + Rate Limit"
  Action->>Repo: "createOrderWithStockLock(...)"
  Repo->>DB: "RPC / insertRow + decrement batch stock"
  DB-->>Repo: "Order code & totals"
  Repo-->>Action: "CreatedOrder"
  Action->>Alerts: "Trigger low-stock & push alerts (async)"
  Action-->>UI: "Redirect to /orders/[code]"
```

### B. Admin Mutation Flow (e.g., Categories, Batches, Zones, Security)

```mermaid
flowchart TD
  Comp["Admin Manager Component (JSX only)"] --> Hook["useAdminActionForm / use*Manager Hook"]
  Hook --> Action["src/features/admin/actions/*.action.ts"]
  Action --> Auth["requireAdminUser() + Zod Schema"]
  Auth --> Service["*.service.ts (Validation & Rules)"]
  Service --> Repo["*.repository.ts"]
  Repo --> Query["query.ts (insertRow / updateById / unwrapOrThrow)"]
  Query --> Reval["revalidatePath('/admin') & revalidatePath('/')"]
```

### C. AI Support Concierge & Payment Proof Verification

```mermaid
flowchart LR
  Client["SupportConciergeSheet / PaymentInstructionsCard"] --> Route["/api/ai/support or /api/orders/payment-proof"]
  Route --> Service["supportConcierge.service.ts / paymentProof.service.ts"]
  Service --> Repo["catalog.repository.ts & order.repository.ts"]
  Service --> AI["src/lib/ai/ (Gemini Model + JSON/Markdown Stream)"]
  AI --> Client
```

---

## 4. React & Next.js Rendering Rules

To keep the bundle small and prevent cascading re-renders:

1. **Keep `'use client'` at the Leaves:**
   - `src/app/layout.tsx`, `src/app/(store)/layout.tsx`, and all `page.tsx` files remain **Server Components**.
   - Only interactive islands (`CartDrawer`, `CatchCard`, `CheckoutForm`, `AdminDashboard`, etc.) carry `'use client'`.
2. **Memoize Context Providers:**
   - `LocaleProvider`, `CartProvider`, and `ToastProvider` wrap all callbacks in `useCallback` and their provider `value` in `useMemo` so consumer components never re-render when unrelated state changes.
3. **Separate Hooks & Constants from JSX:**
   - Components delegate state, side effects, and form handling to `hooks/use*.ts` and import static configurations from `constants/`.
   - Derived arrays passed into hooks or child grids (such as localized zones in `CheckoutForm` and category filter options in `CategorizedCatchSection`) are wrapped in `useMemo`, and list-item cards like `CatchCard` use `React.memo`.
4. **Mount Only the Active Admin Tab:**
   - `AdminDashboard` conditionally renders only the currently selected manager tab so inactive tables and dialogs stay unmounted.

---

## 5. How to Read & Extend the Codebase

1. **Adding a new API endpoint:**
   - Create `src/app/api/<domain>/<name>/route.ts` (validation + HTTP status mapping only).
   - Put business logic in `src/features/<domain>/services/<name>.service.ts`.
   - Put database calls in `src/features/<domain>/repositories/<domain>.repository.ts` using `src/lib/supabase/query.ts`.
2. **Adding a new Admin feature:**
   - Add Zod schema in `schemas/`, repository methods via `query.ts`, service methods in `services/`, and a `'use server'` action in `actions/`.
   - Create a custom hook in `hooks/` for dialog/form state and a presentational manager in `components/`.
   - Register the tab in `src/features/admin/constants/adminNav.ts` and `AdminDashboard.tsx`.
3. **Verification before committing:**
   ```bash
   pnpm typecheck && pnpm lint && pnpm build
   ```
