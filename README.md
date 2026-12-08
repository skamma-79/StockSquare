# StockSquare

![StockSquare logo](frontend/public/Logo.png)

StockSquare is a full-stack inventory and order management application. Administrators manage products and staff accounts, while approved staff can browse inventory and create orders.

## Live application

- [Open StockSquare frontend](https://stock-square-rose.vercel.app/)
- [Admin dashboard route](https://stock-square-rose.vercel.app/admin/dashboard)
- [Admin products route](https://stock-square-rose.vercel.app/admin/products)
- [Staff management route](https://stock-square-rose.vercel.app/admin/staff)
- [All orders route](https://stock-square-rose.vercel.app/admin/orders)
- [Backend health check](https://stocksquare-api.onrender.com/)
- [Backend API base URL](https://stocksquare-api.onrender.com/api)

> The admin routes require an authenticated Admin session. The frontend and backend are deployed separately and communicate through the configured API URL.

## Screenshots

### Admin login

![Admin login](screenshots/admin-login.png)

### Admin dashboard

![Admin dashboard](screenshots/admin-dashboard.png)

### Admin products

![Admin products](screenshots/admin-products.png)

### Admin staff management

![Admin staff management](screenshots/admin-staff-management.png)

### Admin all orders

![Admin all orders](screenshots/admin-all-orders.png)

### Staff account registration

![Staff account registration](screenshots/staff-account-registration.png)

### Staff dashboard

![Staff dashboard](screenshots/staff-dashboard.png)

StockSquare is a full-stack inventory and order management application. Administrators manage products and staff accounts, while approved staff can browse inventory and create orders.

## Features

- Staff registration, login, logout, and account approval/blocking.
- Admin dashboard with product, staff, order, revenue, low-stock, and date-filtered information.
- Product catalog with name/SKU search, category filtering, and pagination.
- Admin product creation, update, and deletion.
- Staff order creation with stock validation and MongoDB transaction-based stock deduction.
- Staff order history and an admin-wide, date-filterable, paginated order list.
- Role-protected frontend routes and authenticated backend API routes.

## Tech stack

- **Frontend:** React 19, React Router 7, Vite 8, Tailwind CSS 4, Lucide icons.
- **Backend:** Node.js, Express 5, Mongoose 9, MongoDB.
- **Authentication and validation:** JSON Web Tokens, bcrypt, express-validator.
- **Other backend middleware:** CORS and express-rate-limit.

Dependencies and scripts are defined separately in `frontend/package.json` and `backend/package.json`. The root `package.json` does not define project scripts.

## Project structure

```text
StockSquare/
├── backend/
│   ├── config/                 # MongoDB connection
│   ├── controllers/            # Auth, users, products, orders, admin
│   ├── middleware/             # JWT/admin checks, validation, error handling
│   ├── models/                 # User, Product, Order
│   ├── routes/                 # Express API route declarations
│   ├── scripts/                # Admin account provisioning script
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/                 # Favicon and icon assets
│   ├── src/
│   │   ├── components/         # Shared, layout, and UI components
│   │   ├── context/             # Authentication state
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── pages/              # Auth, admin, and staff screens
│   │   ├── routes/             # React Router configuration
│   │   ├── services/            # API clients
│   │   ├── styles/
│   │   └── utils/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── postman/
│   └── StockSquare.postman_collection.json
├── package.json
└── package-lock.json
```

The frontend includes admin pages for the dashboard, products, staff management, and all orders. Staff pages cover the dashboard, product browsing, order creation, and personal order history.

## Local installation and setup

### Prerequisites

- Node.js and npm compatible with the versions required by the frontend and backend dependencies.
- MongoDB. Order creation uses transactions, so use a replica set or a `mongos` connection; a standalone MongoDB instance does not support the required transaction behavior.

### Configure and start the backend

From the repository root:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
```

On macOS/Linux, use `cp .env.example .env` instead of `Copy-Item`.

Edit `backend/.env` locally with the values described below. Start MongoDB first. Provision a local/test admin account using the same environment file:

```powershell
node scripts/createAdmin.js
```

Then start the API:

```powershell
npm run dev
```

The backend listens on `PORT`, defaulting to `5000`. `npm start` runs the production server command.

### Configure and start the frontend

In a second terminal, from the repository root:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
```

On macOS/Linux, use `cp .env.example .env`. Vite normally serves the app at `http://localhost:5173`; the API default is `http://localhost:5000/api`.

Available frontend scripts:

```text
npm run dev
npm run lint
npm run build
npm run preview
```

## Environment variables

`backend/.env.example` documents the variables used by the backend and admin provisioning script. Replace placeholders locally; do not commit `.env` or put real credentials in documentation.

```dotenv
PORT=5000
MONGO_URI=<MongoDB connection string for a replica set or mongos>
JWT_SECRET=<long randomly generated signing secret>
ADMIN_NAME=<test admin display name>
ADMIN_EMAIL=<test admin email>
ADMIN_PASSWORD=<strong local test password>
FRONTEND_URL=http://localhost:5173
```

`ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` are used by `backend/scripts/createAdmin.js` to provision an admin account. They are not hard-coded application credentials. `FRONTEND_URL` accepts a comma-separated list of allowed origins; the server defaults to `http://localhost:5173` when it is unset.

The frontend reads `VITE_API_URL` at build time:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

The frontend falls back to this local API URL if `VITE_API_URL` is unset. Set the correct API URL in the frontend build environment for deployment.

## API endpoints

Protected API calls require an `Authorization: Bearer <JWT>` header. “Approved admin/staff” means an authenticated account whose current database status is approved.

| Method | Endpoint | Access | Purpose and supported inputs |
|---|---|---|---|
| `GET` | `/` | Public | API health response. |
| `POST` | `/api/auth/register` | Public | Register staff with `name`, `email`, and `password`; new accounts are pending. |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` and `password`; only approved accounts receive a JWT. |
| `GET` | `/api/users` | Admin | List staff accounts. |
| `PATCH` | `/api/users/:id/status` | Admin | Set a staff account’s `status` to `approved` or `blocked`. |
| `GET` | `/api/admin/dashboard` | Admin | Dashboard metrics; optional `threshold`, `from`, and `to` query parameters. |
| `GET` | `/api/products/categories` | Approved admin/staff | List product categories. |
| `GET` | `/api/products` | Approved admin/staff | List products; optional `page`, `limit`, `search`, and `category`. Search matches product name and SKU. |
| `POST` | `/api/products` | Admin | Create a product with `name`, `sku`, `category`, `price`, `stock`, and optional `description`. |
| `PUT` | `/api/products/:id` | Admin | Update product fields. |
| `DELETE` | `/api/products/:id` | Admin | Delete a product. |
| `POST` | `/api/orders` | Approved staff | Create an order with an `items` array containing product IDs and positive integer quantities. |
| `GET` | `/api/orders/my-orders` | Approved staff | List the authenticated staff member’s orders. |
| `GET` | `/api/orders` | Admin | List orders; optional `page`, `limit`, `from`, and `to`. |

Pagination limits for product and admin order lists are between 1 and 100. Authentication registration and login are rate limited. Invalid input is returned as `400`, missing or invalid authentication as `401`, insufficient privileges or non-approved status as `403`, missing resources as `404`, duplicate registration/SKU as `409`, and insufficient stock as `409`.

The API does **not** define a single-order lookup endpoint such as `GET /api/orders/:id`, or an HTTP endpoint to create an admin account.

## MongoDB models and relationships

All three Mongoose schemas enable timestamps (`createdAt` and `updatedAt`).

```mermaid
erDiagram
    USER ||--o{ STOCK_ORDER : "createdBy ObjectId reference"
    STOCK_ORDER ||--o{ ORDER_ITEM : "embeds items[]"
    PRODUCT ||--o{ ORDER_ITEM : "referenced by product ObjectId"

    USER {
        ObjectId _id
        string name
        string email
        string password
        string role
        string status
    }
    PRODUCT {
        ObjectId _id
        string name
        string sku
        string category
        number price
        number stock
        string description
    }
    STOCK_ORDER {
        ObjectId _id
        ObjectId createdBy
        number totalAmount
        string status
    }
    ORDER_ITEM {
        ObjectId product
        number quantity
        number price
    }
```

`ORDER_ITEM` represents an embedded subdocument in `Order.items`; it is not a separate MongoDB collection. Each order references its creator in `createdBy` and products from its embedded line items. User roles are `admin` or `staff`; staff status is `pending`, `approved`, or `blocked`.

## Authentication and role-based access

- Registration creates a staff account with `pending` status. An admin must approve it before it can log in.
- Login verifies the bcrypt-hashed password and returns a JWT that expires after one day.
- The frontend stores the JWT and user profile in local storage and sends the JWT as a Bearer token.
- For protected requests, the backend verifies the JWT and reloads the account’s current role and status from MongoDB. Missing/invalid/expired tokens are rejected with `401`; non-approved accounts and role-denied requests receive `403`. Blocking staff therefore also invalidates their access when they use an older JWT.
- Product reads are available to approved staff and admins; product mutations and admin/user/order-list operations are admin-only. Order creation and personal order history are staff-only.
- Registration and login are limited to 10 attempts per 15-minute window by the configured authentication rate limiter.

## Postman collection

Import [`postman/StockSquare.postman_collection.json`](postman/StockSquare.postman_collection.json) into Postman. Its `baseUrl` defaults to `http://localhost:5000`.

1. Set `adminEmail`, `adminPassword`, and `testPassword` in the collection variables locally. Admin credentials must belong to an account provisioned in the test database.
2. Run Admin Login to save `adminToken`. Register Staff generates a unique reserved `example.test` email and saves `pendingStaffId`.
3. Use Users > Approve Staff, then run Login Staff to save `staffToken`.
4. Create a test product with stock `2`; run the insufficient-stock request with quantity `3`, then verify stock remains `2`, and create a one-unit order.
5. Get My Orders saves `orderId` from the returned list. The API has no request to fetch an individual order by ID.
6. The optional block check uses the generated staff account and its existing token, then restores the account to approved.

The collection includes assertions for expected status codes and response fields. The product deletion request is guarded and will be skipped unless `allowProductDeletion` is set to the exact string `true`; only enable it for the generated test product, after order tests. Use an isolated test database, not production data. **The collection has not yet been confirmed as executed successfully against the deployed API.** Record the actual run results here after completing the production test checklist. Do not publish real passwords, JWTs, or populated Postman variables.

## Live deployment

- **Frontend:** https://stock-square-rose.vercel.app
- **Backend API health:** https://stocksquare-api.onrender.com/
- **API base URL:** `https://stocksquare-api.onrender.com/api`
- **GitHub repository:** https://github.com/skamma-79/StockSquare

The frontend is deployed on Vercel with the project root set to `frontend`. The `frontend/vercel.json` rewrite sends application routes to `/index.html` so React Router URLs can be opened directly. The backend is deployed separately on Render. The API health endpoint has previously returned the expected success response; this does not by itself prove that every authenticated workflow works end to end.

### Deployment environment

Configure these values in the hosting providers' environment settings, not in committed files:

- Backend: `PORT`, `MONGO_URI`, `JWT_SECRET`, and `FRONTEND_URL=https://stock-square-rose.vercel.app`.
- Frontend build: `VITE_API_URL=https://stocksquare-api.onrender.com/api`.

Order creation requires MongoDB transaction support (a replica set or `mongos`). The admin account is provisioned through `backend/scripts/createAdmin.js` using protected environment values. Do not add production passwords, JWT secrets, database URIs, or populated Postman tokens to this repository.

### Final production verification still required

- Complete the Staff registration → Admin approval → Staff login workflow.
- Verify product browsing/search/filter/pagination and Admin product CRUD.
- Verify multi-item order creation, stock deduction, and insufficient-stock rejection (including confirming stock is unchanged after a rejected transaction).
- Verify Staff order history and Admin low-stock, all-orders, date-filter, and daily-revenue views.
- Run the Postman collection against an isolated test database / safe test accounts and record the results. Confirm unauthenticated protected requests return `401` and staff access to Admin-only endpoints returns `403`.
- Restrict the MongoDB Atlas network access rule; do not leave `0.0.0.0/0` enabled as a permanent setting.

Safe test-account credentials should be shared with the evaluator through the approved private submission channel, not committed to this public README.
