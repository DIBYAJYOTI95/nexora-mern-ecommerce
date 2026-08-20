# NEXORA — Production-Ready MERN E-Commerce Platform

> **Tagline**: *"Discover Better. Shop Smarter."*  
> **Target**: Software Engineering Placement Drive Portfolio & Real-World Commercial Product

NEXORA is a high-performance, commercial-grade technology lifestyle marketplace built using the **MERN Stack** (MongoDB, Express.js, React.js, Node.js). Designed to stand out in software placement interviews, NEXORA showcases clean architectural patterns, JWT authentication with RBAC, MongoDB schemas with indexing, an order state machine, Stripe payment signature verification, debounced live search, dynamic analytical charts, responsive UI/UX, and robust error handling.

---

## 🌟 Key Features

### 1. 🛡️ Authentication & Security
- **JWT Authentication**: Bearer token authentication stored in cookies/headers.
- **Role-Based Access Control (RBAC)**: Enforced both on frontend route guards and backend Express middlewares (`protect`, `admin`).
- **Bcrypt Password Hashing**: Hashed credentials with salt rounds.
- **Security Middlewares**: Helmet HTTP header protection, CORS configuration, rate limiting, and input sanitization.

### 2. ⚡ Product Discovery & Search Engine
- **Instant Debounced Live Search**: Client-side debounced modal with live product matches, brand tags, and price previews.
- **Multi-Param Filtering**: Category, Brand, Price range slider, Rating stars, and Stock availability filters.
- **URL Query Synchronization**: URL query preservation (`/products?category=electronics&sort=price-low&page=2`) enabling bookmarkable filter states.
- **Quick View Modal**: Inspect specifications and product galleries without leaving the listing page.

### 3. 🛒 Cart, Wishlist & Coupon Engine
- **Persistent Cart & Wishlist**: Syncs user cart with MongoDB backend.
- **Coupon Validation**: Validates coupon expiration dates, minimum purchase thresholds, percentage/fixed discounts, and usage limits (e.g., `NEXORA10`, `WELCOME20`).
- **Dynamic Cost Breakdown**: Subtotal, 18% GST calculation, shipping fee calculation, and grand total.

### 4. 💳 Multi-Step Checkout & Payment Architecture
- **4-Step Checkout Wizard**: Address Entry -> Shipping Selection -> Payment Gateway -> Final Order Confirmation.
- **Server-Side Payment Signature Verification**: Prevents tampered frontend status by verifying signatures on the Express backend before confirming orders.
- **Automatic Stock Inventory Deduction**: Auto-decrements inventory on successful payment and restores stock if an order is cancelled.

### 5. 📦 Order State Machine & Live Tracking
- **Strict Transition Rules**: Orders move through `Processing` -> `Confirmed` -> `Packed` -> `Shipped` -> `Out for Delivery` -> `Delivered`.
- **Invalid Transition Defense**: Backend state machine checks prevent invalid state jumps (e.g. jumping from `Processing` directly to `Delivered`).
- **Visual Order Timeline**: Interactive step-by-step visual tracker for customers.

### 6. 📊 Admin Management Console
- **Executive Metrics**: Total Revenue, Total Orders, Customer Count, AOV, and Conversion Rate.
- **Interactive Visual Analytics**: Monthly revenue trends and category distribution charts powered by Recharts.
- **Product CRUD & Stock Controller**: Create, update, or delete products, update inventory counts, and toggle `Featured`, `Trending`, and `Flash Deal` flags.
- **User Directory**: Toggle account active state and promote/demote user roles.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 + Vite
- **State Management**: Redux Toolkit (Slices for `auth`, `cart`, `wishlist`, `toast`)
- **Styling**: Tailwind CSS with custom glassmorphism design system
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Charts**: Recharts

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB + Mongoose (with in-memory fallback)
- **Security**: JWT, BcryptJS, Helmet, CORS, Express Rate Limit
- **Logger**: Morgan

---

## 🔑 Demo Credentials (For Placement Reviewers)

| Role | Email | Password | Access Capabilities |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@nexora.com` | `Admin@123` | Full Admin Dashboard, Revenue Charts, Product CRUD, Order Status State Machine, User Directory |
| **Customer** | `user@nexora.com` | `User@123` | Product Browsing, Cart, Wishlist, Multi-step Checkout, Order Tracking |

---

## 🚀 How to Run Locally

### 1. Prerequisites
- Node.js (v18+)
- npm (v9+)

### 2. Installation
Clone repository and install dependencies:

```bash
# Backend installation
cd backend
npm install

# Frontend installation
cd ../frontend
npm install
```

### 3. Database Setup & Seeding
Populate MongoDB with 30+ products, categories, demo users, coupons, and sample reviews:

```bash
cd backend
npm run seed
```

*(Note: If local MongoDB is not running, the system automatically uses an in-memory database instance so you can demo the platform immediately without configuration!)*

### 4. Running the Development Servers

```bash
# Terminal 1 - Run Backend API Server (Port 5000)
cd backend
npm run dev

# Terminal 2 - Run Frontend Dev Server (Port 5173)
cd frontend
npm run dev
```

Access application at: `http://localhost:5173`

---

## 📁 Project Architecture

```
nexora/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection & fallback setup
│   │   ├── controllers/     # Business logic & response handlers
│   │   ├── middleware/      # Auth JWT, RBAC Admin, Error handler
│   │   ├── models/          # Mongoose Schemas (User, Product, Order, etc.)
│   │   ├── routes/          # Express REST API routes
│   │   ├── utils/           # ApiError, ApiResponse, asyncHandler
│   │   ├── seed.js          # Database seeder (30+ products, users, admin)
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Server listener
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios client with JWT interceptors
│   │   ├── components/      # Navbar, Footer, ProductCard, QuickView, etc.
│   │   ├── store/           # Redux Toolkit slices (auth, cart, wishlist, toast)
│   │   ├── pages/           # Home, ProductListing, ProductDetails, Checkout, Admin, etc.
│   │   ├── App.jsx          # Router & layout setup
│   │   ├── main.jsx         # React DOM entry point
│   │   └── index.css        # Tailwind CSS & glassmorphism theme
│   ├── vite.config.js
│   └── package.json
│
├── README.md
└── package.json
```

---

## 💡 Key Interview Talking Points

When presenting **NEXORA** in placement technical interviews, highlight:

1. **State Machine Architecture**: Explain how orders transition strictly via state machine rules in `Order.js` and `orderController.js`, preventing illegal status skips.
2. **Server-Side Payment Verification**: Explain why frontend-only payment verification is unsafe and how NEXORA validates payment intents on the backend before deducting stock.
3. **Resilient Database Layer**: Demonstrate how `db.js` gracefully handles connection fallbacks to keep the platform online under all conditions.
4. **URL Query Filter Sync**: Show how URL search parameters remain in sync with filter state so users can share exact product filter links.
