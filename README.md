# VELORA — Fashion E-Commerce Store

**VELORA** is a modern fashion e-commerce storefront designed for discovering and shopping curated fashion products. Customers can browse collections, explore product details, contact the team, and submit orders. Administrators manage products, orders, payment verification, store settings, sales records, and team access through a protected dashboard.



## Features

- Product listings with category filters and search
- Product detail pages with image galleries and WhatsApp enquiries
- Customer contact form and order submission
- Configurable delivery fees, payment methods, and advance amounts
- Admin order management and manual payment verification
- Protected admin dashboard for products, settings, and employees
- Employee accounts with assigned posts and admin-reviewed edit/delete requests
- Manual sales records and sales dashboard
- Responsive layouts and animated page elements

## Tech Stack

- **Frontend:** React, React Router, Vite, Tailwind CSS, Lucide
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Media Storage:** Cloudinary
- **Authentication:** JWT-based protected admin and employee access

## Project Structure

```text
backend/
  config/       Database connection
  controllers/   API handlers
  middleware/    Authentication, uploads, and error handling
  models/       MongoDB models
  routes/       API routes
  scripts/      Admin account setup

frontend/
  public/       Logos, banners, and category images
  src/          React application, styles, and API client
```

## Requirements

- Node.js and npm
- MongoDB connection string
- Cloudinary account for product image uploads

## Local Development

### 1. Install Backend Dependencies

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Configure the following variables in `backend/.env`:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string (`MONGO_URI` is also accepted) |
| `JWT_SECRET` | Authentication token secret; minimum 32 characters |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `FRONTEND_URL` | Frontend origin allowed by CORS, e.g. `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `ADMIN_EMAIL` | Email for the admin account created by the seed script |
| `ADMIN_PASSWORD` | Password for the admin account |
| `PORT` | API port; defaults to `5000` |
| `WHATSAPP_NUMBER` | Default WhatsApp contact number |

### 2. Create or Update Admin Account

```powershell
npm run seed:admin
```

### 3. Start the Backend API

```powershell
npm run dev
```

API runs at `http://localhost:5000`.

Health endpoint: `http://localhost:5000/health`

### 4. Install and Configure Frontend

Open a separate terminal:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
```

Configure the frontend environment variables:

- `VITE_API_URL` — API base URL (local: `http://localhost:5000/api`)
- `VITE_WHATSAPP_NUMBER` — WhatsApp number used for customer enquiries

### 5. Start Frontend

```powershell
npm run dev
```

Open `http://localhost:5173`.

## API Overview

The API is mounted under `/api`. Main public endpoints include:

- `/api/products` and `/api/products/:slug`
- `/api/orders` for order submission and pricing calculation
- `/api/contact-messages` for contact form submissions
- `/api/settings` for public store settings

Admin and employee endpoints require appropriate authentication and authorization. The API also exposes `/health` for service health checks.

## Validation

### Frontend

```powershell
cd frontend
npm run lint
npm run build
```

### Backend

```powershell
cd backend
node --check server.js
```

## Deployment Configuration

For a deployed frontend, configure `VITE_API_URL` to point to the deployed API base URL and set the backend `FRONTEND_URL` to the deployed frontend origin.

Configure MongoDB and Cloudinary credentials in the deployment environment. Never commit real `.env` files or secrets.
