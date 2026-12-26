# Storeify Project Report

## 1. Project Overview

Storeify is a full-stack multi-vendor marketplace demonstration. It allows independent stores to sell products through one shared storefront, while customers place orders and administrators manage the entire platform.

The project is currently a **prototype with an in-memory server repository**. It is fully usable for local development and demonstrations, but it is not persistent across server restarts and is not production-ready until a real database and deployment infrastructure are added.

## 2. Technology Stack

### Frontend

- React 18
- Vite 6
- React Router 6
- Axios
- React Hook Form
- Zod
- Tailwind CSS 3
- Recharts
- Sonner notifications
- Lucide React icons

The frontend entry point is `client/src/main.jsx`. The application routes are declared in `client/src/App.jsx`.

### Backend

- Node.js with ECMAScript modules
- Express 4
- Zod request validation
- JSON Web Tokens
- bcrypt password hashing
- CORS and Helmet
- Multer and Sharp for image uploads
- Morgan logging
- Express rate limiting

The backend entry point is `server/src/server.js`.

## 3. Main Project Structure

```text
D:\Shopify
|-- client
|   |-- src
|   |   |-- components       Reusable UI, layout and marketplace components
|   |   |-- context          Authentication and cart state
|   |   |-- lib              API client, constants, formatting and validation
|   |   |-- pages            Public, customer, merchant and admin pages
|   |   |-- App.jsx          Frontend route definitions
|   |   |-- main.jsx         React application entry point
|   |-- index.html
|   |-- package.json
|   |-- vite.config.js
|-- server
|   |-- src
|   |   |-- config           Environment configuration
|   |   |-- constants        Shared role, status and business constants
|   |   |-- controllers      HTTP request/response handlers
|   |   |-- data             Seed data and in-memory database
|   |   |-- middleware       Authentication, validation, uploads and errors
|   |   |-- repositories     Data-access abstraction
|   |   |-- routes           Express routes
|   |   |-- services         Business logic
|   |   |-- utils            JWT, serialization, pagination and helpers
|   |   |-- validators       Zod schemas
|   |   |-- app.js           Express application
|   |   |-- server.js        HTTP server startup
|   |-- scripts/smoke-test.mjs
|   |-- uploads/products
|   |-- package.json
|   |-- .env
|-- PROJECT_REPORT.md
```

## 4. User Roles

### Customer

Customers can:

- Browse categories, stores and products
- Search and filter products
- View product and store details
- Register and maintain a profile
- Add and update cart items
- Check out and create one or more orders
- Track order status
- Cancel eligible pending or confirmed orders
- Change their password

Customer routes begin with `/account`; shopping, cart and checkout routes are public or customer-protected.

### Merchant

Merchants can:

- Manage their store information
- Create, edit, archive or delete products
- Upload product images
- View and update store orders
- Move orders through valid status stages
- Add tracking numbers
- View merchant analytics and revenue charts

Merchant routes are under `/merchant`.

### Admin

Administrators can:

- View platform-wide analytics
- Suspend or activate users
- Suspend or activate stores
- Approve the operational status of products
- Delete products
- View users, stores, products and orders
- Review platform-wide order activity

Admin routes are under `/admin`.

## 5. Main Application Workflows

### Registration

Users register with a name, email, password and role. Customer registration creates a customer account. Merchant registration additionally creates an active store and generates a unique slug.

The password must contain at least eight characters, including a letter and a number.

### Login

The frontend stores the JWT in `localStorage` under `storeify_token`.

On startup, the frontend calls `/api/auth/me` to restore the session. Requests automatically include the token in the `Authorization: Bearer <token>` header.

If a token expires or becomes invalid, the frontend removes the local session and prompts the user to log in again.

### Product Discovery

The catalog supports:

- Category filtering
- Store filtering
- Text search
- Featured products
- Popular, newest, price and rating sorting
- Pagination
- Related products
- Store-specific product listings

### Cart

Carts belong to customers and are managed through authenticated API endpoints. The server calculates:

- Item count
- Subtotal
- Shipping estimate
- Tax estimate
- Final estimate
- Remaining free-shipping amount

All prices and dashboard values are formatted in Indian rupees (INR) using Indian number
grouping. Free shipping begins at a subtotal of ₹2,500. Below that threshold, the flat
shipping fee is ₹499.

### Checkout

Checkout performs validation for:

- Empty cart
- Product existence
- Active product status
- Active store status
- Available stock
- Shipping address
- Payment method

Cart items are grouped by store. A separate order is created for every store represented in the cart. This ensures one merchant owns and fulfills each order.

The tax rate is 8 percent, and card payments are marked paid while cash on delivery remains unpaid.

### Order Status

The order flow is:

```text
pending -> confirmed -> packed -> shipped -> delivered
```

Only valid status transitions are accepted:

- Pending → Confirmed
- Confirmed → Packed
- Packed → Shipped
- Shipped → Delivered

Pending, confirmed and packed orders may also be cancelled. Cancellation restores product stock and marks a paid order as refunded.

## 6. Demo Accounts

| Role | Email | Password |
|---|---|---|
| Customer | `alex@example.com` | `Customer@123` |
| Merchant | `maya@linenandloom.dev` | `Merchant@123` |
| Admin | `admin@storeify.dev` | `Admin@123` |

The login screen also exposes these accounts through demo-account buttons.

## 7. Frontend Route Map

| Route | Access | Purpose |
|---|---|---|
| `/` | Public | Homepage |
| `/products` | Public | Product directory |
| `/products/:id` | Public | Product details |
| `/stores` | Public | Store directory |
| `/stores/:slug` | Public | Storefront |
| `/login` | Public | Login |
| `/register` | Public | Registration |
| `/cart` | Customer | Shopping cart |
| `/checkout` | Customer | Checkout |
| `/account/profile` | Authenticated | Profile |
| `/account/orders` | Customer | Order history |
| `/account/orders/:id` | Customer | Order details |
| `/merchant` | Merchant | Merchant dashboard |
| `/merchant/products` | Merchant | Product management |
| `/merchant/products/new` | Merchant | Create product |
| `/merchant/products/:id/edit` | Merchant | Edit product |
| `/merchant/orders` | Merchant | Merchant orders |
| `/merchant/orders/:id` | Merchant | Merchant order details |
| `/merchant/store` | Merchant | Store settings |
| `/admin` | Admin | Admin dashboard |
| `/admin/users` | Admin | User management |
| `/admin/stores` | Admin | Store management |
| `/admin/products` | Admin | Product management |
| `/admin/orders` | Admin | Platform order management |

The frontend also has unauthorized and not-found pages.

## 8. Backend API Map

All API routes are prefixed with `/api`.

### Health

- `GET /health`

### Authentication

- `POST /auth/register`
- `POST /auth/login`
- `GET /auth/me`
- `PATCH /auth/me`
- `PATCH /auth/password`
- `POST /auth/logout`

### Catalog

- `GET /categories`
- `GET /stores`
- `GET /stores/:slug`
- `GET /products`
- `GET /products/featured`
- `GET /products/:id`

### Cart

- `GET /cart`
- `POST /cart/items`
- `PATCH /cart/items/:productId`
- `DELETE /cart/items/:productId`
- `DELETE /cart`

### Customer Orders

- `POST /orders`
- `GET /orders`
- `GET /orders/:id`
- `PATCH /orders/:id/cancel`

### Merchant

- `GET /merchant/stats`
- `GET /merchant/store`
- `PUT /merchant/store`
- `GET /merchant/products`
- `POST /merchant/products`
- `GET /merchant/products/:id`
- `PATCH /merchant/products/:id`
- `DELETE /merchant/products/:id`
- `GET /merchant/orders`
- `GET /merchant/orders/:id`
- `PATCH /merchant/orders/:id/status`

### Admin

- `GET /admin/stats`
- `GET /admin/users`
- `PATCH /admin/users/:id/status`
- `GET /admin/stores`
- `PATCH /admin/stores/:id/status`
- `GET /admin/products`
- `PATCH /admin/products/:id/status`
- `DELETE /admin/products/:id`
- `GET /admin/orders`
- `GET /admin/orders/:id`

### Uploads

- `POST /uploads?folder=products`

Uploaded images are resized and converted to WebP, then served below `/uploads`.

## 9. Request and Response Style

Successful API responses generally follow:

```json
{
  "success": true,
  "data": {},
  "message": "Optional message"
}
```

Errors follow the application error middleware and usually contain:

```json
{
  "success": false,
  "message": "Human-readable error",
  "errors": []
}
```

The frontend API client unwraps `response.data.data` and exposes validation errors to React Hook Form.

## 10. Configuration

### Frontend Environment

The optional `client/.env.example` setting is:

```env
VITE_API_URL=
```

Leave it empty for local development. Vite proxies `/api` and `/uploads` to `http://localhost:5000`.

Set it to a full API URL only when frontend and API are deployed on different origins.

### Backend Environment

`server/.env` is loaded from the server root:

```env
NODE_ENV=development
PORT=5000
JWT_SECRET=<secret>
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
UPLOAD_DIR=uploads
MAX_UPLOAD_MB=5
```

Before deployment:

- Replace the JWT secret with a long random value.
- Set `NODE_ENV=production`.
- Set `CLIENT_ORIGIN` to the deployed frontend URL.
- Move secrets to deployment environment variables.
- Never commit real credentials or private tokens.

## 11. Local and Development Commands

### Install dependencies

```powershell
cd D:\Shopify\client
npm install

cd D:\Shopify\server
npm install
```

### Run development servers

Frontend:

```powershell
cd D:\Shopify\client
npm run dev
```

Backend:

```powershell
cd D:\Shopify\server
npm run dev
```

Frontend URL: `http://localhost:5173`

API URL: `http://localhost:5000/api`

Health check: `http://localhost:5000/api/health`

### Production frontend build

```powershell
cd D:\Shopify\client
npm run build
npm run preview
```

If `client/dist` exists, the Express server will also serve the built frontend when starting with `npm start`.

### API smoke test

Start the server first, then run:

```powershell
cd D:\Shopify\server
node scripts/smoke-test.mjs
```

The script verifies public catalog access, authentication, cart and checkout behavior, role boundaries, order transitions, product CRUD, registrations, suspension and image uploads.

## 12. Current Data Model

The in-memory database contains these collections:

- `users`
- `stores`
- `categories`
- `products`
- `orders`
- `carts`
- `meta`

Seed data is rebuilt every time the server process starts. Any newly created or modified records disappear after restart.

The repository layer clones records while reading and writing. This keeps controllers and services isolated from the underlying data implementation.

This is designed for replacement:

```text
Controller -> Service -> Repository -> Database
```

Controllers should not access arrays in `src/data/database.js` directly. Add or update MongoDB operations only inside repository implementations.

## 13. Business Rules

Important constants are in `server/src/constants/domain.js`.

| Rule | Value |
|---|---:|
| Free shipping threshold | ₹2,500 |
| Flat shipping fee | ₹499 |
| Tax rate | 8 percent |
| Platform commission | 10 percent |
| Maximum cart quantity per product | 99 |
| Maximum uploaded file size | 5 MB |
| Maximum product images | 6 |
| JWT lifetime | 7 days |

Commission is defined in the code but should not be treated as a complete payments implementation.

## 14. Security and Validation

Existing protections include:

- JWT authentication
- bcrypt password hashing
- Role-based route authorization
- Suspended-account checks
- Zod input validation
- Helmet security headers
- CORS origin allowlisting
- Request size limits
- Authentication, API and upload rate limiting
- Image MIME and size validation
- Image conversion with Sharp

Important limitations:

- JWT is stored in browser local storage.
- There is no refresh-token rotation.
- There is no real payment gateway.
- Email/SMS notifications are not implemented.
- There is no persistent session store.
- Uploaded files are stored locally.
- No formal automated test framework exists yet.

## 15. Required Changes for MongoDB

MongoDB support is the highest-priority infrastructure change.

### Recommended collections

- users
- stores
- categories
- products
- orders
- carts
- uploads

### Required work

1. Add MongoDB driver or Mongoose.
2. Add `MONGODB_URI` to environment configuration.
3. Create schemas and indexes.
4. Replace `database.js` and repository reads/writes.
5. Add transactions for checkout and cancellation.
6. Store passwords as bcrypt hashes only.
7. Add timestamps and data migrations.
8. Ensure the seed script runs only against an intended local environment.
9. Update the smoke test to reset and verify database fixtures.

Suggested MongoDB indexes:

- Users: unique email
- Stores: unique slug and ownerId
- Products: storeId, category and text search fields
- Orders: customerId, storeId and status
- Carts: unique customerId

## 16. Recommended Future Updates

### Short-term

- Add a database
- Add automated unit and integration tests
- Add ESLint and Prettier
- Replace demo passwords and local secrets
- Hide or remove demo credentials in production
- Add pagination and filtering consistently
- Add stale-cart handling when stock changes
- Add product soft deletion and audit history
- Add `.env.example` client configuration if deployed separately

### Medium-term

- Integrate Stripe or another real payment provider
- Add server-side payment webhooks
- Add email verification
- Add forgot-password and reset-password flows
- Add refresh-token support and secure cookie sessions
- Add shipping and tax provider integration
- Add image object storage such as S3 or Azure Blob
- Add seller reviews and product reviews
- Add inventory reservation during checkout
- Add search indexing

### Long-term

- Add API documentation with OpenAPI or Swagger
- Split services into deployable jobs if traffic grows
- Add Redis for sessions and caching
- Add queues for emails and order events
- Add analytics events
- Add refunds and payout management
- Add multi-currency support
- Add internationalized addresses and taxes
- Add CI/CD and infrastructure configuration
- Add Kubernetes or managed cloud deployment

## 17. Suggested Update Locations

| Change | Primary files |
|---|---|
| Add frontend page | `client/src/App.jsx`, `client/src/pages/...` |
| Add frontend API call | `client/src/lib/api.js` |
| Change cart behavior | `client/src/context/CartContext.jsx`, `server/src/services/cart.service.js` |
| Change checkout totals | `server/src/services/order.service.js`, `server/src/constants/domain.js` |
| Change order statuses | `server/src/constants/domain.js`, `server/src/validators/schemas.js`, `server/src/services/order.service.js` |
| Change authentication | `server/src/services/auth.service.js`, `server/src/middleware/auth.js`, `server/src/utils/jwt.js` |
| Change validation | `server/src/validators/schemas.js` |
| Add database collection | `server/src/data/database.js`, repository under `server/src/repositories/` |
| Add API endpoint | route, controller, service and optionally repository |
| Change business settings | `server/src/constants/domain.js` |
| Change environment settings | `server/.env`, `server/src/config/env.js` |
| Change frontend route protection | `client/src/components/layout/ProtectedRoute.jsx`, `client/src/App.jsx` |
| Change uploaded-image behavior | `server/src/middleware/upload.js`, `server/src/controllers/upload.controller.js` |

## 18. Architectural Guidelines

When adding features:

1. Add the Zod request schema.
2. Add or update the route.
3. Add or update the controller.
4. Implement business logic in a service.
5. Keep database operations in repositories.
6. Add frontend API methods in `client/src/lib/api.js`.
7. Add the frontend page or component.
8. Protect the route with the correct role.
9. Add validation and error handling.
10. Run the smoke test and add focused tests.

Avoid placing database queries or multi-step business decisions in Express route files. Keep them in services and repositories so the code can be tested and migrated to MongoDB.

## 19. Deployment Overview

A typical deployment can use:

- Frontend static host or reverse proxy
- Node.js server host
- MongoDB database
- Persistent object storage
- Secret manager
- HTTPS
- Automated build and test pipeline

For same-origin deployment, the Express server can serve `client/dist`.

For separate frontend and backend deployment:

- Set `VITE_API_URL` to the public API URL.
- Set `CLIENT_ORIGIN` to the frontend URL.
- Configure CORS, HTTPS and content security policy.
- Replace `/uploads` with persistent or object-storage URLs.

## 20. Final Assessment

Storeify already demonstrates a complete marketplace workflow and clean separation between frontend, routes, controllers, services and repositories.

Its main gaps are persistence, real payment processing, external notification delivery and infrastructure-grade security. It is suitable as a learning or prototype project, and the repository architecture provides a reasonable foundation for an upgrade to MongoDB and production deployment.
