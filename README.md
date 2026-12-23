# E-Commerce Web Application

React (Vite) + Express + MongoDB. JWT login, bcrypt password hashing.

## Features
- Product listing with search
- User registration and login
- Cart (add, change quantity, remove) saved per user
- Checkout creates an order and reduces stock
- My orders page
- Admin dashboard: add, edit and delete products, see all orders, change order status (cancelling restocks the items)

## How to run
Needs Node.js 20.6+ and MongoDB running on `localhost:27017`.

1. `npm install`
2. `npm run dev` (adds the admin account and sample products on the first run)
3. Open http://localhost:5173

Admin login: `admin@example.com` / `admin123`. Change `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env` before the first run to use your own.

## API summary
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Products: `GET /api/products?q=`, `GET /api/products/:id`, `POST/PUT/DELETE` (admin only)
- Cart (login needed): `GET /api/cart`, `POST /api/cart/items`, `PUT/DELETE /api/cart/items/:productId`
- Orders (login needed): `POST /api/orders`, `GET /api/orders`. Admin: `GET /api/orders/all`, `PUT /api/orders/:id/status`
