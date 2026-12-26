# Storeify — Build. Manage. Sell.

Storeify is a full-stack multi-vendor marketplace where customers browse independent stores,
merchants manage products and orders, and administrators manage the platform.

## Features

### Customers

- Browse stores, categories and products
- Search and sort products
- Maintain a cart
- Checkout across multiple stores
- Track orders and cancel eligible orders
- Update profile and password

### Merchants

- Manage store profile and branding
- Create, edit and remove products
- Upload and optimize product images
- Manage store orders and tracking numbers
- View sales and product analytics

### Administrators

- View platform analytics
- Manage users and account status
- Approve or suspend stores
- Manage product status
- Review platform-wide orders

## Currency

The project currently uses **Indian Rupees (INR)**:

- Currency formatting uses `en-IN` and `Intl.NumberFormat`
- UI amounts use the `₹` symbol
- Free shipping threshold: **₹2,500**
- Flat shipping fee: **₹499**
- Tax: **8%**
- Existing numeric seed prices are treated as INR-denominated values

Currency formatting is centralized in
[client/src/lib/format.js](client/src/lib/format.js).

## Technology

### Frontend

- React 18
- Vite 6
- React Router
- Axios
- React Hook Form
- Zod
- Tailwind CSS
- Recharts
- Sonner

### Backend

- Node.js
- Express
- Zod
- JWT
- bcrypt
- Multer
- Sharp
- Helmet
- CORS

> The server uses an in-memory data repository and rebuilds seed data whenever it starts.
> MongoDB or another persistent database is required for production use.

## Project Structure

```text
Storeify/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── server/
│   ├── scripts/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── validators/
│   ├── uploads/
│   └── package.json
├── PROJECT_REPORT.md
└── README.MD
```

## Requirements

- Node.js 18 or newer
- npm
- Windows PowerShell, macOS Terminal or Linux shell

## Installation

From the project root:

```powershell
npm install
npm run install:all
```

This installs root tooling and dependencies for both the client and server.

## Run the Project

Run the API and frontend together:

```powershell
npm run dev
```

Or run them separately.

Frontend:

```powershell
cd client
npm run dev
```

Open: http://localhost:5173

Backend:

```powershell
cd server
npm run dev
```

API: http://localhost:5000/api

Health check: http://localhost:5000/api/health

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Customer | `alex@example.com` | `Customer@123` |
| Merchant | `maya@linenandloom.dev` | `Merchant@123` |
| Admin | `admin@storeify.dev` | `Admin@123` |

All demo data is reset when the server restarts.

## API Overview

Authentication:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `PATCH /api/auth/me`
- `PATCH /api/auth/password`

Catalog:

- `GET /api/categories`
- `GET /api/stores`
- `GET /api/stores/:slug`
- `GET /api/products`
- `GET /api/products/:id`

Cart and orders:

- `GET /api/cart`
- `POST /api/cart/items`
- `PATCH /api/cart/items/:productId`
- `DELETE /api/cart/items/:productId`
- `DELETE /api/cart`
- `POST /api/orders`
- `GET /api/orders`
- `PATCH /api/orders/:id/cancel`

Merchant and admin routes are available below `/api/merchant` and `/api/admin`.

## Build for Production

```powershell
npm run build
```

The Vite build is written to `client/dist`.

Run the complete Express server in production mode after configuring the environment:

```powershell
cd server
npm start
```

If `client/dist` exists, Express serves the built frontend from the same origin.

## Environment Configuration

The server reads `server/.env`.

```env
NODE_ENV=development
PORT=5000
JWT_SECRET=replace-this-with-a-long-random-secret
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
UPLOAD_DIR=uploads
MAX_UPLOAD_MB=5
```

The client optionally reads `VITE_API_URL`. For local development, it can remain empty
because Vite proxies `/api` and `/uploads` to port 5000.

Before deployment:

- Replace the JWT secret
- Set `NODE_ENV=production`
- Set `CLIENT_ORIGIN` to the deployed frontend URL
- Configure a real database
- Configure persistent image storage
- Integrate a real payment provider

## Smoke Test

Start the API first:

```powershell
cd server
npm run dev
```

Then run:

```powershell
cd server
node scripts/smoke-test.mjs
```

The smoke test checks health, catalog access, authentication, carts, checkout, role
permissions, order transitions, product CRUD, registration, account suspension and uploads.

## Main Update Areas

| Update | Files |
|---|---|
| Currency formatting | `client/src/lib/format.js` |
| Shipping and tax rules | `server/src/constants/domain.js` |
| Frontend routes | `client/src/App.jsx` |
| API wrapper methods | `client/src/lib/api.js` |
| Authentication | `server/src/services/auth.service.js`, `server/src/middleware/auth.js` |
| Checkout and orders | `server/src/services/order.service.js` |
| Request validation | `server/src/validators/schemas.js` |
| Database migration | `server/src/data/database.js`, `server/src/repositories/` |
| Image uploads | `server/src/middleware/upload.js`, `server/src/controllers/upload.controller.js` |

## Future Production Work

The next major improvements are:

1. Replace in-memory repositories with MongoDB
2. Add database transactions
3. Integrate Razorpay or another Indian payment provider
4. Add GST configuration and invoice support
5. Add PIN-code and address validation
6. Add refresh tokens or secure HTTP-only sessions
7. Move uploads to object storage
8. Add email, SMS and WhatsApp notifications
9. Add automated tests and CI/CD
10. Add production deployment configuration

Additional implementation detail is available in
[PROJECT_REPORT.md](PROJECT_REPORT.md).
