# Genz Dhabba client

React 19, Vite, Tailwind CSS v4, and React Router frontend skeleton for the customer,
restaurant, rider, and admin experiences.

## Development

```sh
npm install
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5000`.
Production builds can be checked with `npm run build`.

## Routes

- `/` — public landing page
- `/role` — role selection
- `/auth/:role` — login and sign-up
- `/customer/home` — search and filter demo restaurants
- `/customer/restaurant/:id` — restaurant menu and cart entry
- `/customer/cart` — quantities, time slots, and promo codes
- `/customer/checkout` — address selection and booking confirmation
- `/customer/bookings` — create, update, track, and cancel bookings
- `/restaurant/dashboard` and `/restaurant/menu` — orders and menu CRUD
- `/rider/dashboard` — availability and assignments
- `/admin/dashboard` — platform overview

Authentication currently uses a local mock so role-based navigation can be tried
without a backend. The API helpers are ready for integration; see the TODO in
`src/context/AuthContext.jsx`. Customer orders, bookings, restaurant orders, and menu
changes use client-side demo state and reset on refresh.
