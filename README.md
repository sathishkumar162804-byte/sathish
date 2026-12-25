# VASTRA — Myntra-Inspired Full-Stack E-Commerce App

A complete fashion & lifestyle e-commerce application built with:
- **Backend:** Java 21, Spring Boot 4, Spring Security (Stateless JWT + BCrypt), Spring Data JPA, Jakarta Validation, REST API
- **Database:** MySQL 8.0 (`myntra_db`)
- **Frontend:** React 19, Vite, React Router, Lucide Icons, custom Myntra-inspired editorial CSS

---

## Project Structure

```text
myntra-ecommerce/
├── backend/              # Java Spring Boot REST API (port 8080)
│   ├── build.gradle
│   └── src/main/java/com/myntra/ecommerce/
│       ├── config/       # SecurityConfig, JwtService, JwtAuthFilter, DataSeeder, GlobalExceptionHandler
│       ├── controller/   # Auth, Product, Cart, Wishlist, Address, Order, Health REST endpoints
│       ├── dto/          # Request/Response Java records
│       ├── entity/       # JPA entities mapped to MySQL tables
│       ├── repository/   # Spring Data JPA repositories
│       └── service/      # Business logic + shared CouponService
├── database/
│   └── schema.sql        # Standalone MySQL 8 schema reference
├── frontend/             # React + Vite storefront (port 5173, proxies /api -> :8080)
│   ├── public/images/    # Local studio fashion photos + flat-lay category visuals
│   └── src/              # Components, Contexts, REST client, and 8 full pages
├── start-backend.bat     # One-click Windows launcher for Spring Boot
└── start-frontend.bat    # One-click Windows launcher for React dev server
```

---

## Quick Start (Windows)

### 1. Start MySQL Server 8.0
Make sure your **MySQL80** service is running (open `services.msc` → start **MySQL80**, or launch **MySQL Workbench 8.0**).

Spring Boot automatically creates the `myntra_db` database, generates all tables, and seeds:
- **13 categories**
- **30 fashion & lifestyle products** across Men, Women, Kids, Home & Beauty
- **Sample product reviews**
- **2 demo user accounts** (and a default Bengaluru shipping address)

*(Optional)* You can also inspect or run [database/schema.sql](database/schema.sql) manually in MySQL Workbench.

### 2. Run the Spring Boot Backend
Double-click `start-backend.bat`, or run in PowerShell/Command Prompt:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
$env:DB_PASSWORD = "your_mysql_root_password"   # defaults to "root"
cd backend
& "C:\Users\Gokul\.gradle\wrapper\dists\gradle-9.8.2-bin\8wepis63pzuhrlfaiy04bagwu\gradle-9.8.2\bin\gradle.bat" bootRun --no-daemon
```

Backend API runs at `http://localhost:8080` (health check: `GET http://localhost:8080/api/health`).

### 3. Run the React Frontend
Double-click `start-frontend.bat`, or run:

```powershell
cd frontend
npm.cmd run dev
```

Open **`http://localhost:5173`** in your browser!

> **Tip:** PowerShell on this PC blocks `npm.ps1` due to execution policy, so always use `npm.cmd` (already configured in `start-frontend.bat`).

---

## Demo Accounts & Coupons

| Role | Email | Password |
| :--- | :--- | :--- |
| Shopper | `demo@vastra.in` | `Demo@123` |
| Admin | `admin@vastra.in` | `Admin@123` |

*(The login modal includes an **Auto-Fill** button for the demo shopper account.)*

| Coupon Code | Benefit | Minimum Order |
| :--- | :--- | :--- |
| `FIRST200` | Flat ₹200 OFF | ₹999 |
| `VASTRA10` | 10% OFF (up to ₹600) | ₹1,499 |
| `STYLE500` | Flat ₹500 OFF | ₹2,999 |
| `FESTIVE15` | 15% OFF (up to ₹1,000) | ₹3,999 |

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new customer |
| `POST` | `/api/auth/login` | Public | Login and get JWT |
| `GET` | `/api/auth/me` | JWT | Current logged-in user |
| `GET` | `/api/categories` | Public | List categories (optional `?gender=`) |
| `GET` | `/api/products` | Public | Filter, search, sort & paginate products |
| `GET` | `/api/products/filters` | Public | Distinct brands, colors, categories |
| `GET` | `/api/products/{id}` | Public | Product details |
| `GET` | `/api/products/{id}/similar` | Public | Similar products in same category |
| `GET` | `/api/products/{id}/reviews` | Public | Product reviews |
| `POST` | `/api/products/{id}/reviews` | JWT | Submit a review & recalculate rating |
| `POST/PUT/DELETE` | `/api/products/**` | ADMIN | Create/update/delete catalog products |
| `GET` | `/api/coupons` | Public | List active coupon codes |
| `GET` | `/api/cart` | JWT | Fetch shopping bag + totals |
| `POST` | `/api/cart/items` | JWT | Add item + size to bag |
| `PUT` | `/api/cart/items/{id}` | JWT | Update item size or quantity |
| `DELETE` | `/api/cart/items/{id}` | JWT | Remove item from bag |
| `POST` | `/api/cart/apply-coupon` | JWT | Validate & preview coupon discount |
| `GET` | `/api/wishlist` | JWT | Saved wishlist products |
| `POST` | `/api/wishlist/toggle/{productId}` | JWT | Toggle product in wishlist |
| `POST` | `/api/wishlist/move-to-bag/{productId}` | JWT | Move item with selected size to bag |
| `GET/POST/PUT/DELETE` | `/api/addresses/**` | JWT | Manage delivery addresses |
| `GET` | `/api/orders` | JWT | User order history |
| `POST` | `/api/orders` | JWT | Place order from bag (simulated payment) |
| `PATCH` | `/api/orders/{id}/cancel` | JWT | Cancel an eligible order |
