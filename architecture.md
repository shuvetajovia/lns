# Architecture

## High-Level Architecture

The Mother Nature platform consists of a React + Vite storefront, an authenticated single-owner web admin area, a shared Electron desktop admin shell (`admin-portal/`), and a Supabase backend (Authentication, Postgres with Row Level Security, and RPC functions).

```mermaid
flowchart TD
    subgraph Client["Customer & Owner Web App"]
        ReactApp["React 19 + Vite 6 SPA"]
        Router["HashRouter (#/)"]
        AuthCtx["AuthContext (Supabase Auth + Idle Timers)"]
        ShopCtx["ShopContext + Local Cart/Wishlist"]
    end

    subgraph Desktop["Admin Portal (Desktop)"]
        ElectronMain["Electron Main (electron-main.cjs)"]
        AdminRenderer["Shared Renderer (#/admin)"]
    end

    subgraph Backend["Supabase Hosted Services"]
        SupaAuth["Supabase Auth (Email/Password + Optional Phone OTP)"]
        SupaDB["Postgres + RLS (products, profiles, areas, orders, reviews)"]
        SupaRPC["RPCs (is_store_admin, update_store_order_status, newsletter)"]
    end

    subgraph Data["Static Delivery Data"]
        Pincode["deliveryPincodes.json (Tamil Nadu)"]
    end

    ReactApp --> Router
    ReactApp --> AuthCtx
    ReactApp --> ShopCtx
    ShopCtx --> Pincode
    AuthCtx --> SupaAuth
    AuthCtx --> SupaRPC
    ShopCtx --> SupaDB
    ShopCtx --> SupaRPC

    AdminRenderer --> ElectronMain
    AdminRenderer --> AuthCtx
    AdminRenderer --> ShopCtx
```

## Components

### 1. Storefront & Web Admin (`src/`)
- **Framework:** React 19 + Vite 6 (`vite.config.js`), routed via `HashRouter` (`src/main.jsx`, `src/App.jsx`).
- **Authentication & Authorization (`src/context/AuthContext.jsx`):**
  - Uses `@supabase/supabase-js` (`src/supabase.js`) for email/password sign-in, customer sign-up, password reset, and optional phone verification (`VITE_PHONE_VERIFICATION_ENABLED`).
  - Owner access is determined exclusively by the server-side `is_store_admin()` RPC backed by `public.store_admin`, never by `user_metadata`.
  - Enforces customer (`VITE_CUSTOMER_IDLE_MINUTES`, default 30) and admin (`VITE_ADMIN_IDLE_MINUTES`, default 15) inactivity timeouts.
- **Storefront Data & Cart (`src/context/ShopContext.jsx`, `src/CloudService.js`):**
  - Reads catalog products and active Tamil Nadu delivery districts (`areas`) from Supabase without substituting mock stock when offline or empty.
  - Carts and wishlists are stored in browser `localStorage` scoped per signed-in account ID (or guest cart, merged upon sign-in).
  - Delivery address validation checks `src/data/deliveryPincodes.json` and active `areas` districts in both client UI and Postgres triggers.

### 2. Admin Portal Desktop Shell (`admin-portal/`)
- **Framework:** Electron (`admin-portal/electron-main.cjs`) loading the shared React renderer built via `admin-portal/vite.config.js`.
- **Security Configuration:** BrowserWindow runs with `nodeIntegration: false`, `contextIsolation: true`, and `sandbox: true`, opening `https://` links externally and blocking cross-origin navigation inside the window.
- **Note on Legacy Script:** `admin-portal/update_app.js` is a legacy source-editing script excluded from linting and is not an automatic updater.

### 3. Database & Migrations (`sql/`, `supabase/`)
- SQL migrations (`sql/setup-safe.sql`, `sql/query 2.sql` through `sql/query 7 v1.sql`) configure `store_admin`, RLS policies, normalized Indian mobile uniqueness, review cleanup/archival, `delivery_pincodes` validation, and authenticated order/newsletter RPCs.
- Email templates live in `supabase/templates/` for reference when Custom SMTP is enabled on the hosted Supabase project.

### 4. Payments & Order Placement Status
- Online payments and browser order creation are **intentionally unavailable** (`CloudService.addOrder` rejects submissions) until a merchant payment gateway and trusted server-side payment/webhook workflow are integrated.

### 5. Automated Verification (`tests/`)
- **Unit & Database (`npm run test:unit`):** Uses `node:test` and in-memory `@electric-sql/pglite` to verify SQL migrations, RLS, mobile normalization, pincode/district validation, and Vite privacy rules.
- **Browser Regressions (`npm test`):** Playwright smoke suites verify auth, mobile layout, recovery/checkout/cart flows, desktop admin rendering, navigation, and search using mocked Supabase responses.
