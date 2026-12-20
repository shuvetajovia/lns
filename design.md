# Design Specifications

## Brand Guidelines

**Brand Name:** Mother Nature
**Tagline:** The First Step in Health
**Core Theme:** Premium Native Foods, Organic, Traditional Kanchipuram Roots.

### Typography
The application uses readable serif and sans-serif pairings configured in `index.html` and `src/index.css`:
- **Primary Font (Headings):** Cormorant Garamond / Playfair Display (serif headings for heritage and editorial emphasis).
- **Secondary Font (Body):** Outfit (sans-serif, clean and legible for catalog, forms, and checkout).

### Color Palette
Exact tokens are defined in `src/index.css` via CSS custom properties:
- **Primary:** Deep burgundy and earthy botanical greens reflecting "Mother Nature" and traditional heritage.
- **Backgrounds:** Warm ivory and soft creams for visual clarity.
- **Accents:** Muted gold borders and highlights for calls to action (Add to Cart, Checkout).
- **Text:** Deep brown and muted slate tones for readable contrast.

## User Interface (UI)

- **Layout:** Responsive grid system verified across 320px, 390px, 768px, 1024px, 1280px, and 1440px viewports with dedicated mobile and desktop navigation.
- **Micro-interactions:** Framer Motion powers subtle entry animations, drawer transitions, and product card interactions.
- **Icons:** Lucide React icons are used consistently across navigation, auth, cart, wishlist, and admin views.

## User Experience (UX)

- **Guest Browsing & Protected Flows:** Guests can browse the homepage, shop catalog, search results, and product detail pages; `/#/account`, `/#/checkout`, and `/#/admin` require authentication.
- **Search & Discovery:** Supports instant search, collection filters, price sorting, and Tamil/Sanskrit product name matching via URL query parameters (`/#/shop?search=...`).
- **Pincode & District Verification:** Shared delivery fields (`DeliveryFields.jsx`) validate Tamil Nadu 6-digit pincodes against active delivery districts before saving profile or checkout addresses.
- **Account-Scoped Cart & Wishlist:** Saved cart and wishlist items persist per account in browser storage; guest cart items merge on sign-in.
- **Checkout & Payment Status:** Checkout Step 1 validates and saves the customer's delivery address while preserving the cart; Step 2 clearly indicates that online payment processing is deferred until gateway integration is configured (no simulated or unverified orders are submitted).
