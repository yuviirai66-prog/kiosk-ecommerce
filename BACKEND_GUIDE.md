# Backend API specification for Kiosk

The backend in `server/` implements this specification (one deliberate difference: admins may move an order forward more than one step, e.g. Placed to Shipped).
This file is the API contract: it tells you exactly what the finished frontend expects,
so that when your Express server matches it, everything works with no frontend changes.

Base URL: `https://kiosk-ecommerce.onrender.com/api` (the frontend reads `VITE_API_URL`).
All bodies and responses are JSON. Private routes expect `Authorization: Bearer <jwt>`.

---

## 1. Suggested folder structure

```
server/
  config/        db.js (mongoose.connect), env checks
  models/        User, Address, Category, Product, Cart, Wishlist, Order, Review
  controllers/   authController, productController, cartController, ...
  middleware/    auth.js (protect), role.js (adminOnly), error.js, validate.js
  routes/        one router file per resource
  utils/         generateToken, slugify, seed.js
  server.js
```

Packages to look up: `express`, `mongoose`, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`,
`express-validator` (or `joi`), `helmet`, `express-rate-limit`.

## 2. Models (fields the frontend reads and writes)

| Model | Fields |
|---|---|
| **User** | name, email (unique, lowercase), passwordHash (select:false), role (`customer`/`admin`), phone, isActive (default true), resetToken + resetExpires, timestamps |
| **Address** | user (ref), fullName, phone (10 digits), line1, line2, city, state, pincode (6 digits) |
| **Category** | name (unique), slug (unique, generated from name) |
| **Product** | name, description, price, mrp (optional), images [String], category (ref), stock (int ≥ 0), variants [{name, options:[String]}], status (`active`/`draft`), ratingAvg, ratingCount, soldCount (for "popular"), timestamps |
| **Cart** | user (ref, unique), items [{ product (ref), quantity, variant: Object }] |
| **Wishlist** | user (ref, unique), products [ref] |
| **Order** | user (ref), orderNumber (unique, readable), items [{ product, name, image, price, quantity, variant }] (**snapshot**), addressSnapshot {fullName, phone, line1, line2, city, state, pincode}, totals {subtotal, shipping, tax, total}, paymentMethod (`mock_card`/`mock_upi`/`cod`), paymentStatus (`pending`/`paid`/`failed`), orderStatus (`Placed`/`Confirmed`/`Shipped`/`Delivered`/`Cancelled`), timestamps |
| **Review** | user (ref), product (ref), rating 1-5, comment; unique index on (user, product) |

Add indexes: text index on Product name/description, and on category, price, createdAt.

## 3. Business rules (must match `client/src/utils/format.js`)

- **Totals:** `subtotal = Σ price × qty`; `shipping = 0` if subtotal ≥ 999 else 49; `tax = round(subtotal × 0.05)`; `total = subtotal + shipping + tax`.
- **Never trust prices from the client.** Read price/stock from the database when building the cart response and creating the order.
- Adding to cart: reject if quantity > stock; if the same product + same variant exists, increase its quantity instead of adding a duplicate row.
- If a product has `variants`, require one chosen option per variant name.
- **Placing an order:** (1) validate the address belongs to the user, (2) re-check stock for every item, (3) if `paymentOutcome === 'failure'` and method isn't `cod`, respond **402** with a clear message and create no order, (4) otherwise create the order with snapshots, decrement stock, increment soldCount, set `paymentStatus` to `paid` (`pending` for COD), (5) clear the cart. Think about doing steps 4-5 safely (a Mongo transaction or an atomic `findOneAndUpdate` with `stock: {$gte: qty}`).
- **Cancelling:** only the owner, only while `Placed` or `Confirmed`; restore stock.
- **Status updates (admin):** allowed flow `Placed → Confirmed → Shipped → Delivered`; `Cancelled` allowed before `Shipped`; a delivered or cancelled order can't change. Restore stock if cancelled.
- **Reviews:** one per user per product; recompute `ratingAvg` and `ratingCount` on the product after each review.
- Deleting a category that still has products → **400** with a helpful message.
- Deactivated users (`isActive:false`) must be refused at login and by the `protect` middleware.
- Public product list returns only `status: 'active'` products. If an admin sends `includeDrafts=true`, include drafts (verify the role on the server!).

## 4. Endpoints

`P` = needs login, `A` = admin only. All errors should look like `{ "message": "Readable text" }`
(optionally `errors: [{message}]` for validation) with correct status codes (400, 401, 403, 404, 409, 500).

### Auth
| Method & path | Access | Body | Response |
|---|---|---|---|
| POST `/auth/register` | public | name, email, password | 201 `{ token, user }` (409 if email taken) |
| POST `/auth/login` | public | email, password | `{ token, user }` (401 on wrong credentials) |
| GET `/auth/me` | P | | `{ user }` |
| PUT `/auth/profile` | P | name, phone | `{ user }` |
| PUT `/auth/password` | P | currentPassword, newPassword | `{ message }` |
| POST `/auth/forgot-password` | public | email | `{ message }` (same message whether or not the email exists; for the demo you may log the reset link in the server console) |
| POST `/auth/reset-password/:token` | public | password | `{ message }` |

`user` object = `{ _id, name, email, role, phone }` (never include the hash). The `role` of a self-registered user is always `customer`.

### Categories
| Method & path | Access | Response |
|---|---|---|
| GET `/categories` | public | array of `{ _id, name, slug }` |
| POST `/categories` | A | body `{ name }` → created category |
| PUT `/categories/:id` | A | body `{ name }` → updated category |
| DELETE `/categories/:id` | A | `{ message }` |

### Products
| Method & path | Access | Notes |
|---|---|---|
| GET `/products` | public | query: `q, category, minPrice, maxPrice, inStock, sort (newest/popular/rating/price_asc/price_desc), page, limit, includeDrafts` → `{ products, total, page, pages }`. Populate `category {_id,name,slug}`. |
| GET `/products/:id` | public | → `{ product }` (populated category). 404 if missing. |
| POST `/products` | A | body: name, description, price, mrp?, category, stock, images[], variants[], status → created product |
| PUT `/products/:id` | A | same fields → updated product |
| DELETE `/products/:id` | A | `{ message }` |
| GET `/products/:id/reviews` | public | array of `{ _id, rating, comment, createdAt, user:{name} }` |
| POST `/products/:id/reviews` | P | body `{ rating, comment }` → review (409 if already reviewed) |

### Cart (all P). Every cart response has this shape:
`{ items: [{ _id, product: {_id, name, price, images, stock}, quantity, variant }], subtotal }`
| Method & path | Body |
|---|---|
| GET `/cart` | |
| POST `/cart` | `{ productId, quantity, variant }` |
| PUT `/cart/:itemId` | `{ quantity }` (0 or less is invalid; > stock is 400) |
| DELETE `/cart/:itemId` | |
| DELETE `/cart` | clears everything |

### Wishlist (all P)
| Method & path | Response |
|---|---|
| GET `/wishlist` | `{ products: [populated products] }` |
| POST `/wishlist/:productId` | toggles add/remove → `{ products: [...] }` |

### Addresses (all P, always filtered by the logged-in user)
GET `/addresses` → array · POST `/addresses` → created · PUT `/addresses/:id` → updated · DELETE `/addresses/:id` → `{ message }`.
A user must never be able to read or change another user's address (ownership check).

### Orders
| Method & path | Access | Notes |
|---|---|---|
| POST `/orders` | P | body `{ addressId, paymentMethod, paymentOutcome }` → 201 `{ order }` |
| GET `/orders/mine` | P | query `status, page, limit` → `{ orders, total, page, pages }` (newest first) |
| GET `/orders/:id` | P | → `{ order }`. Owner **or** admin only, otherwise 403/404. |
| PUT `/orders/:id/cancel` | P | → `{ order }` |
| GET `/orders` | A | query `status, page, limit` → `{ orders, total, page, pages }`, populate `user {name,email}` |
| PUT `/orders/:id/status` | A | body `{ status }` → `{ order }` |

### Admin
| Method & path | Response |
|---|---|
| GET `/admin/stats` | A → `{ totalSales, totalOrders, totalUsers, totalProducts, ordersByStatus: {Placed: n, ...}, lowStock: [{_id,name,stock}] (stock ≤ 5, max 5 items), recentOrders: [last 5, with user.name] }`. Hint: use `aggregate` with `$group` for sales and status counts; exclude Cancelled orders from sales. |
| GET `/admin/users` | A → `{ users, total, page, pages }` (query `page, limit`; no password fields) |
| PUT `/admin/users/:id` | A → body `{ isActive }` → `{ user }`. An admin must not be able to deactivate themselves. |

## 5. Middleware checklist
1. `protect`: read the Bearer token, verify with `JWT_SECRET`, load the user, reject inactive users (401).
2. `adminOnly`: `req.user.role === 'admin'` else 403. **Role checks live on the server, hiding links in React is not security.**
3. Central error handler: turns thrown errors (Mongoose validation, duplicate key `11000`, bad ObjectId `CastError`, JWT errors) into `{ message }` with the right status code.
4. Validation (express-validator/joi) on register, login, product, address, order and review bodies.
5. `cors({ origin: CLIENT_URL })`, `helmet()`, and a rate limiter on `/auth/login` and `/auth/register`.

## 6. Seed script (needed for demo + marking)
Create `utils/seed.js` that wipes and inserts:
- 1 admin (`admin@kiosk.test`) and 1 customer (`customer@kiosk.test`) with known passwords (hash them with bcrypt like real users),
- 5-6 categories, 20+ products with real image URLs (or leave `images` empty and let the frontend show its placeholder), a few with variants, some low on stock, and one at 0 stock.
Put those credentials in your README ("Demo credentials for each role" is a required submission item).

## 7. Suggested build order (about a day)
1. `server.js`, DB connection, `.env`, health route.
2. User model, register/login/me, `protect` and `adminOnly`. **Test in Postman.**
3. Category + Product CRUD and the filtered list. Run the seed script.
4. Cart and Wishlist. Then Addresses.
5. Orders (the most important part for marks: stock check, snapshot, totals, cancel, status).
6. Reviews and admin stats/users.
7. Error handling pass, then deploy (Render/Railway + MongoDB Atlas, CORS set to your Vercel URL).

## 8. Be ready to explain in the viva
How bcrypt hashing and JWT verification work · why prices are read from the DB, not the client · how `protect`/`adminOnly` stop a customer calling `/admin/*` · your Order model and why it stores snapshots · at least three routes end to end (suggestion: `POST /auth/login`, `POST /cart`, `POST /orders`).
