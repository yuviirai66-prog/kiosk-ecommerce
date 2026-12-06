# Kiosk server (Node + Express + MongoDB)

## Run it
```bash
cd server
npm install
cp .env.example .env     # then fill in MONGO_URI and JWT_SECRET
npm run seed             # demo data + demo logins (wipes the database!)
npm run dev              # http://localhost:5000/api   (health check: /api/health)
```
Then start the client (`cd ../client && npm run dev`) with `VITE_API_URL=https://kiosk-ecommerce.onrender.com/api`.

## Demo credentials (created by `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@kiosk.test | Admin@123 |
| Customer | customer@kiosk.test | Customer@123 |

## Environment variables
`PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL` (comma-separate several origins for CORS). Never commit `.env`.

## Structure
```
config/db.js            MongoDB connection
models/                 User, Address, Category, Product, Cart, Wishlist, Order, Review
controllers/            business logic (auth, products, cart, orders, admin ...)
middleware/             auth.js (protect, optionalAuth, adminOnly), error.js, sanitize.js
routes/                 one router per resource
utils/                  helpers, constants (shipping/tax rules), cart helpers, seed.js
server.js               app entry point
```

## Security features (good viva points)
- Passwords hashed with **bcrypt** (12 rounds); hashes are `select:false` and never returned.
- **JWT** access tokens; `protect` verifies the token and rejects deactivated users.
- **Role checks on the server** (`adminOnly`), so customers get 403 on admin routes even if they call the API directly.
- **Ownership checks**: addresses and orders are always queried by the logged-in user's id.
- Prices and stock always come from the database, never from the client.
- NoSQL-injection guard (`sanitize.js`), `helmet`, CORS allow-list, rate limiting on auth routes, input validation in controllers.
- Password-reset tokens are stored hashed and expire after 15 minutes (the demo prints the link in the server console).

## API endpoint list
Auth: `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/password`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token`
Categories: `GET /categories`; admin: `POST`, `PUT /:id`, `DELETE /:id`
Products: `GET /products` (q, category, minPrice, maxPrice, inStock, sort, page, limit), `GET /products/:id`; admin: `POST`, `PUT /:id`, `DELETE /:id`
Reviews: `GET /products/:id/reviews`, `POST /products/:id/reviews`
Cart: `GET /cart`, `POST /cart`, `PUT /cart/:itemId`, `DELETE /cart/:itemId`, `DELETE /cart`
Wishlist: `GET /wishlist`, `POST /wishlist/:productId` (toggle)
Addresses: `GET`, `POST`, `PUT /:id`, `DELETE /:id` on `/addresses`
Orders: `POST /orders`, `GET /orders/mine`, `GET /orders/:id`, `PUT /orders/:id/cancel`; admin: `GET /orders`, `PUT /orders/:id/status`
Admin: `GET /admin/stats`, `GET /admin/users`, `PUT /admin/users/:id`
Full request/response shapes are in `../BACKEND_GUIDE.md`.

## How checkout works (`controllers/orderController.js`)
1. Validate payment method and that the address belongs to the user.
2. Load the cart and re-check every product (active, enough stock) from the database.
3. If the demo payment is set to "fail", return 402 and create nothing.
4. Reserve stock with an atomic `updateOne({stock: {$gte: qty}}, {$inc: ...})`. If any item fails, previously reserved stock is put back.
5. Create the order with **snapshots** of items and address, then empty the cart.
Cancelling (while Placed/Confirmed) and admin cancellation both restore stock.
