# Specification

## Summary
**Goal:** Build ZIRUCHI, a full-stack premium perfume e-commerce web app with a dark luxury theme, Internet Identity authentication, and a Motoko backend on the Internet Computer.

**Planned changes:**

### Backend (backend/main.mo)
- Define stable types: Product, Order, Review, User, Coupon with all specified fields; prices stored in paise (Nat)
- Seed 12+ sample products across Eau de Parfum, Eau de Toilette, Luxury Attar, Body Mist, and Premium Combo Pack categories
- Seed 3 coupon codes: ZIRUCHI10 (10%), WELCOME15 (15%), FESTIVE20 (20%)
- Expose CRUD query/update functions for all types
- User auth: auto-create User record on first Internet Identity login; expose profile update, address management, wishlist toggle, subscription toggle
- Cart logic: per-user transient cart with add/remove/update quantity
- Checkout logic: coupon validation, order placement (deduct stock, create Order, award 1 loyalty point per ₹10 spent)
- Payment method enum: UPI, DebitCard, CreditCard, NetBanking
- Review logic: submit review only if user has ordered product; reject duplicates; return average rating per product
- Admin functions (restricted to hardcoded admin principal): add/update/delete product, update order status, view all orders filtered by status, inventory summary

### Frontend
- Apply dark luxury theme globally: background #0A0A0A, cards #151515, gold accent #C9A84C, beige text #E8D5A3, deep brown #3B2314; Playfair Display for headings, Inter for body; fade-in page transitions; gold glow on card hover; gold gradient CTAs
- Mobile-first layout with bottom navigation bar (Home, Shop, Cart with badge, Wishlist, Account)
- **Home Screen:** Full-width hero banner with tagline "ZIRUCHI – A Signature That Speaks Without Words", Shop Now and Explore Fragrances CTAs, four collection sections (Best Sellers, Luxury Collection, Attars & Alcohol-Free, New Launches) with product cards from backend; no contact info
- **Product Listing Screen:** Two-column grid with filter tabs (All, Best Sellers, Luxury, Attars, New Launches, Body Mist); each card shows bottle image, name, fragrance type badge, longevity, price, Add to Cart button
- **Product Detail Page:** Large bottle image, all product fields, fragrance notes as styled pills, quantity stepper, Add to Cart / Buy Now buttons, reviews section with average rating, Add to Wishlist icon
- **Cart & Checkout flow:** Cart with line items, subtotal/discount/grand total, coupon input; Checkout with address selection/form, payment method radio cards, order summary, Place Order; Order Confirmation screen with order ID, items, total paid, estimated delivery
- **User Account:** Login prompt for unauthenticated users (Internet Identity); Account Dashboard with Profile, Order History, Wishlist, Saved Addresses, and Loyalty Points with tier progress
- **Special Features:** Limited Edition Drops page (badge + urgency copy), Festival Combo Packs page (festival theme), Fragrance Recommendation Quiz (4–5 steps mapping to a product result card), Subscription Delivery page (activate/cancel, show benefits)
- **Admin Dashboard** (admin principal only): Product Management table (add/edit/delete), Order Tracking table (status update per row), Inventory table (amber highlight for stock < 10)
- Render generated image assets: hero banner on Home, bottle images on listing/detail pages, ZIRUCHI logo in header

**User-visible outcome:** Users can browse ZIRUCHI perfumes, filter and view product details, take a fragrance quiz, manage a cart with coupon discounts, check out with simulated payment, track orders, manage their profile/wishlist/addresses, earn loyalty points, and access limited edition and subscription features — all within a polished dark gold luxury mobile-first web app.
