# Aditi Industries — New Store Project

A premium, mobile-first local shopping website starter built with React, TypeScript and Vite.

## Run on your computer

1. Install Node.js (LTS).
2. Open this folder in a terminal.
3. Run `npm install`
4. Run `npm run dev`
5. Open the local URL shown by Vite.

## Deploy to Vercel

1. Upload this project to a new GitHub repository.
2. Import that repository into Vercel.
3. Framework preset: Vite.
4. Build command: `npm run build`
5. Output directory: `dist`

## Before accepting real orders

- Replace the sample products in `src/App.tsx` with actual products, prices and images.
- In `placeOrder()` replace the generic WhatsApp link with your store's WhatsApp number using the format `https://wa.me/91XXXXXXXXXX?text=...`.
- Add your actual local delivery area, delivery charges and pickup details.
- This starter currently sends order details to WhatsApp. It does not yet save orders to a database or provide an admin dashboard.
- The logo artwork is in `public/aditi-industries-logo.png`.

## Next development steps

1. Connect Supabase for products, stock, customers and orders.
2. Build a protected admin dashboard.
3. Add service-area validation and configurable delivery/pickup.
4. Add payment gateway only after the business account and provider setup are ready.
