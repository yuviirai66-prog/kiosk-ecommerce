# Kiosk: MERN E-Commerce Capstone

A full-stack e-commerce platform: catalogue, search/filter/sort, product details with variants and reviews,
cart, wishlist, address book, demo checkout, order tracking, and an admin dashboard.

## Status
- `client/`: complete React (Vite) frontend, all files `.js` / `.jsx`
- `server/`: complete Express + MongoDB backend (see `server/README.md`; the API spec is in `BACKEND_GUIDE.md`)

## Run the backend
```bash
cd server && npm install && cp .env.example .env   # fill MONGO_URI and JWT_SECRET
npm run seed && npm run dev                         # http://localhost:5000/api
```

## Run the frontend
```bash
cd client
npm install
cp .env.example .env     # set VITE_API_URL to your backend, e.g. http://localhost:5000/api
npm run dev              # http://localhost:5173
```

## Tech stack
React 18, React Router 6, Axios, Vite. Styling is written in JS (`src/styles/theme.js`), no CSS files.
Fonts: Bricolage Grotesque, Figtree, Caveat Brush. Backend: Node, Express, MongoDB/Mongoose, JWT, bcrypt.

## Frontend structure
```
client/src
  components/   Navbar, Footer, ProductCard, Button (ripple), Reveal (scroll animation), Modal, ...
  context/      Auth, Cart, Wishlist, Toast providers
  hooks/        useCountUp, useDebounce
  pages/        Home, Products, ProductDetail, Cart, Wishlist, Checkout, Orders, Profile, auth pages
  pages/admin/  Dashboard, ManageProducts, ManageCategories, ManageOrders, ManageUsers
  services/     api.js (axios + JWT), endpoints.js (every API call in one place)
  styles/       theme.js (all CSS), injectStyles.js
  utils/        format.js (currency, totals rules, placeholder image)
```

## Routes
Public: `/`, `/products`, `/products/:id`, `/cart`, `/wishlist`, `/login`, `/register`, `/forgot-password`, `/reset-password/:token`
Logged in: `/checkout`, `/order-success/:id`, `/orders`, `/orders/:id`, `/profile`
Admin: `/admin`, `/admin/products`, `/admin/categories`, `/admin/orders`, `/admin/users`

## Demo credentials
Created by `npm run seed`:
- Admin: `admin@kiosk.test` / `Admin@123`
- Customer: `customer@kiosk.test` / `Customer@123`

## Environment variables
Client: `VITE_API_URL`. Server: see `server/.env.example`.

## Deployment
Frontend on Vercel/Netlify (`vercel.json` already handles SPA routing; set `VITE_API_URL`).
Backend on Render/Railway with MongoDB Atlas.
