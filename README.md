# Local Service Booking System

A full-stack web application designed for discovering, booking, and managing local home and lifestyle services (electricians, tutors, caterers, photographers, maintenance, etc.). It includes role-based dashboards for customers, service providers, and administrators, along with PayU payment gateway integration and automatic PDF receipt generation.

---

## Features

- **Authentication & Roles**:
  - JWT-based auth with passwords hashed using `bcryptjs`.
  - Three distinct user roles: `customer`, `provider`, and `admin`.

- **Customer**:
  - Search and filter services by category (`home-maintenance`, `event-lifestyle`, `home-assistance`, `moving-delivery`, `education-training`).
  - View provider profiles and service details.
  - Submit booking requests with preferred time, phone number, and requirements.
  - Track booking states (`pending` → `awaiting_payment` → `confirmed`).
  - Make payments via PayU integration and download generated PDF receipts.

- **Service Provider**:
  - Add, edit, and delete offered services with pricing and descriptions.
  - Manage incoming booking requests: review customer requirements, set the final agreed price, and accept or reject requests.

- **Admin**:
  - Dedicated admin dashboard to monitor all registered users and platform-wide booking activity.

- **Payments & Receipts**:
  - PayU Money test environment integration.
  - Dynamic invoice generation using `pdfkit` saved directly under `backend/receipts/`.

---

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+), Fetch API.
- **Backend**: Node.js, Express.js.
- **Database**: MySQL 8.x (`mysql2` promise pool).
- **Security & Tools**: JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cors`, `nodemon`, `pdfkit`.

---

## Project Structure

```text
local-service-app/
├── backend/
│   ├── middleware/
│   │   ├── auth.js            # Customer/provider JWT verification
│   │   └── adminAuth.js       # Admin role validation
│   ├── receipts/              # Generated invoice PDFs
│   ├── package.json
│   ├── schema.sql             # Database schema and seed data
│   └── server.js              # Express API & PayU handlers
├── frontend/
│   ├── index.html             # Landing page
│   ├── browse.html            # Category browser
│   ├── servicetypes.html      # Service sub-categories
│   ├── providers.html         # Provider listings
│   ├── details.html           # Service detail & booking form
│   ├── login.html             # Login page
│   ├── register.html          # Registration page
│   ├── customer_dashboard.html# Customer bookings & payment actions
│   ├── provider_dashboard.html# Provider request management & services
│   ├── admin_dashboard.html   # Platform-wide user/booking overview
│   ├── payment-success.html   # PayU callback success page
│   ├── payment-failure.html   # PayU callback failure page
│   ├── app.js                 # Frontend business logic & API handling
│   └── style.css              # Main stylesheet
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- [MySQL Server](https://dev.mysql.com/downloads/mysql/) (v8.0+)

---

### 1. Database Setup

1. Start your local MySQL service.
2. Create the database and dedicated user:

```sql
CREATE DATABASE local_service_db;

CREATE USER IF NOT EXISTS 'localservice_user'@'localhost' IDENTIFIED BY 'your_password_here';
GRANT ALL PRIVILEGES ON local_service_db.* TO 'localservice_user'@'localhost';
FLUSH PRIVILEGES;
```

3. Import `schema.sql` into the database:

```bash
# Using MySQL CLI
mysql -u localservice_user -p local_service_db < backend/schema.sql
```
*(Or run the SQL queries from `backend/schema.sql` inside MySQL Workbench / phpMyAdmin).*

---

### 2. Configuration (Environment Variables)

Configure your local database credentials and secrets using environment variables or a `.env` file:

| Variable | Example / Recommended | Description |
| :--- | :--- | :--- |
| `PORT` | `3000` | Port for Express server |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_USER` | `localservice_user` | MySQL username |
| `DB_PASSWORD` | `<your_db_password>` | MySQL password |
| `DB_NAME` | `local_service_db` | Database name |
| `JWT_SECRET` | `<your_random_secret_key>` | Secret key used to sign and verify JWTs |
| `FRONTEND_URL`| `http://127.0.0.1:5500/frontend` | Frontend URL for PayU redirects |
| `PAYUMONEY_KEY` | `<payu_merchant_key>` | PayU merchant key (for payments) |
| `PAYUMONEY_SALT`| `<payu_merchant_salt>` | PayU merchant salt |

---

### 3. Running the Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   # or: node server.js
   ```
4. Verify server & database status by visiting:
   ```text
   http://localhost:3000/test-db
   ```
   You should see: `{"message":"MySQL connection successful!","solution":2}`.

---

### 4. Running the Frontend

The frontend files make requests to `http://localhost:3000`. Serve the frontend using a local web server:

- **Option A (VS Code Live Server - Recommended)**:
  Right-click `frontend/index.html` in VS Code and select **Open with Live Server**. This serves the app on `http://127.0.0.1:5500/frontend/index.html`, matching the default PayU return URL.

- **Option B (Using npx serve)**:
  From the project root:
  ```bash
  npx serve . -l 5500
  ```
  Open `http://localhost:5500/frontend/index.html` in your browser.

---

## Booking & Payment Workflow

1. **Request**: Customer selects a service, fills out details, and clicks "Book Now". Status is set to `pending`.
2. **Review & Quote**: The provider sees the booking under **Pending Requests** in `provider_dashboard.html`. The provider enters the agreed price and accepts the request. Status transitions to `awaiting_payment`.
3. **Payment**: The customer sees a **Pay Now** button in `customer_dashboard.html`. Clicking it initiates a PayU payment request.
4. **Confirmation**: On successful transaction, the status updates to `confirmed`. A PDF invoice is created in `backend/receipts/` and becomes available for download in the customer dashboard.

---

## Seed Accounts (From schema.sql)

| Role | Email | Notes |
| :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` | Access to `admin_dashboard.html` |
| **Customer** | `pavan@gmail.com` | Standard customer account |
| **Provider** | `suman@gmail.com` | Service provider (Catering / Cooking) |
| **Provider** | `sp1@gmail.com` | Service provider (Electrician / Maintenance) |

*(You can also register new accounts anytime via `register.html`)*

---

## API Summary

### Auth
- `POST /api/register` - Create new customer or provider account.
- `POST /api/login` - Authenticate user and receive JWT.

### Services
- `GET /api/services` - List services (supports `?category=` and `?servicetype=` query params).
- `GET /api/services/my-services` - Get current provider's services *(auth required)*.
- `POST /api/services` - Create a service *(provider only)*.
- `PUT /api/services/:id` - Update service details *(provider only)*.
- `DELETE /api/services/:id` - Delete a service *(provider only)*.

### Bookings
- `POST /api/bookings` - Submit new booking request *(customer only)*.
- `GET /api/bookings/my-bookings` - View customer's booking history *(customer only)*.
- `GET /api/bookings/provider` - View incoming booking requests *(provider only)*.
- `PUT /api/bookings/status/:id` - Update status/agreed price *(provider only)*.
- `GET /api/bookings/:id` - Get single booking details *(auth required)*.

### Payments & Invoices
- `POST /api/payment/create-order/:bookingId` - Prepare PayU transaction hash and payload.
- `POST /api/payment/success` - PayU callback endpoint for completed payments.
- `POST /api/payment/failure` - PayU callback endpoint for failed payments.
- `GET /api/payment/receipt/:bookingId` - Download booking receipt PDF.

### Admin
- `GET /api/admin/all-users` - Retrieve all registered accounts *(admin only)*.
- `GET /api/admin/all-bookings` - Retrieve all bookings across the platform *(admin only)*.
