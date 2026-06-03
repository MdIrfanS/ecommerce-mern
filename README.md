# ShopVerse - Full-Stack E-Commerce Platform

A production-style full-stack e-commerce web application built as an **MCA Mini Project** with React, Node.js, Express, and MongoDB.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React, React Router, Tailwind CSS, Axios, Recharts |
| Backend | Node.js, Express, Mongoose |
| Database | MongoDB (Atlas) |
| Auth | JWT, bcrypt |

## Features

- User registration & login with JWT
- Role-based access (User / Admin)
- Product listing with search, filters & sorting
- Product details with reviews & ratings
- Cart & wishlist (persistent in MongoDB)
- Checkout with Cash on Delivery
- Order management & status tracking
- Admin dashboard with analytics
- Admin: products, orders, users management
- Responsive design with loading skeletons & toast notifications

## Project Structure

```
E-Commerce mini/
├── client/          # React frontend (Vite)
├── server/          # Express API
└── README.md
```

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Backend Setup

```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
npm install
npm run seed    # Seed database with sample data
npm run dev     # Start on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd client
cp .env.example .env
npm install
npm run dev     # Start on http://localhost:5173
```

### Demo Credentials (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shopverse.com | admin123 |
| User | user@shopverse.com | user123 |

## API Endpoints

### Auth
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile (protected)
- `PUT /api/auth/profile` - Update profile (protected)

### Products
- `GET /api/products` - List products (filters: search, category, minPrice, maxPrice, sort, featured)
- `GET /api/products/:id` - Product details
- `POST /api/products` - Create product (admin)
- `PUT /api/products/:id` - Update product (admin)
- `DELETE /api/products/:id` - Delete product (admin)

### Cart, Wishlist, Orders
- `GET/POST/PUT/DELETE /api/cart` - Cart operations
- `GET/POST/DELETE /api/wishlist` - Wishlist operations
- `POST/GET /api/orders` - Create & list orders
- `PUT /api/orders/:id` - Update order status (admin)

### Admin
- `GET /api/admin/stats` - Dashboard analytics
- `GET /api/admin/users` - List users
- `PUT /api/admin/users/:id` - Update user role

## Deployment

### Frontend (Vercel)

1. Push `client/` to GitHub
2. Import project in Vercel
3. Set environment variable: `VITE_API_URL=https://your-api.onrender.com/api`
4. Deploy

### Backend (Render / Railway)

1. Push `server/` to GitHub
2. Create Web Service on Render
3. Set environment variables from `.env.example`
4. Set build command: `npm install`
5. Set start command: `npm start`

### MongoDB Atlas

1. Create cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create database user & whitelist IP (0.0.0.0/0 for cloud deploy)
3. Copy connection string to `MONGODB_URI`

## Environment Variables

### Server (`server/.env`)

```
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
CLIENT_URL=https://your-frontend.vercel.app
```

### Client (`client/.env`)

```
VITE_API_URL=https://your-api.onrender.com/api
```

## License

MIT - For educational purposes (MCA Mini Project)
