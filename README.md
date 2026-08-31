# 🛍️ Online Shopping Website Using Microservices Architecture (React + Spring Boot)

A complete, production-ready, and lightweight **2-Microservice E-Commerce System** built with **Java Spring Boot**, **Spring Data JPA**, **REST APIs**, and a **React 18 Single-Page Application (SPA)** frontend.

Designed specifically for college projects, capstones, and microservices architecture demonstrations.

---

## 🏛️ System Architecture

```text
               +----------------------------------------------------+
               |              React 18 SPA Frontend                 |
               | (Catalog, Cart, Checkout, Order Tracker, Admin UI) |
               +-------------------------+--------------------------+
                                         |
                     +-------------------+--------------------+
                     | REST API (8081)                        | REST API (8082)
                     v                                        v
     +-------------------------------+        +-------------------------------+
     |        Product Service        |        |         Order Service         |
     |   (Spring Boot - Port 8081)   |<-------|   (Spring Boot - Port 8082)   |
     +---------------+---------------+  REST  +---------------+---------------+
                     |               (Validate & Stock Deduct)|
                     v                                        v
             +---------------+                        +---------------+
             |  product_db   |                        |   order_db    |
             |  (MySQL / H2) |                        |  (MySQL / H2) |
             +---------------+                        +---------------+
```

---

## 📦 Microservices Breakdown

### 1. Product Service (`Port: 8081`)
Responsible for catalog management, search queries, product CRUD, and inventory management.
* **Database**: `product_db` (Table: `products`)
* **REST Endpoints**:
  * `GET /api/products` — Retrieve all active products
  * `GET /api/products/{id}` — Fetch single product by ID
  * `GET /api/products/search?keyword={query}` — Search products by keyword/category
  * `POST /api/products` — Create new product
  * `PUT /api/products/{id}` — Update existing product
  * `DELETE /api/products/{id}` — Remove product from catalog
  * `POST /api/products/{id}/reduce-stock?quantity={n}` — Deducts stock during order placement
  * `POST /api/products/{id}/restore-stock?quantity={n}` — Restores stock on order cancellation
  * `GET /api/products/health` — Microservice health status

### 2. Order Service (`Port: 8082`)
Responsible for processing customer orders, calculating order totals, and updating order status.
* **Database**: `order_db` (Tables: `orders`, `order_items`)
* **Cross-Service Communication**: Uses Spring `RestTemplate` to query `http://localhost:8081/api/products/{id}` to validate stock and deduct inventory.
* **REST Endpoints**:
  * `POST /api/orders` — Place order (validates price & stock with Product Service)
  * `GET /api/orders` — List all orders
  * `GET /api/orders/{id}` — Get single order details with item list
  * `GET /api/orders/customer/{email}` — Filter orders by customer email
  * `PUT /api/orders/{id}/status?status={STATUS}` — Update status (`PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`)
  * `DELETE /api/orders/{id}` — Cancel order and automatically restore stock in Product Service
  * `GET /api/orders/health` — Microservice health status

### 3. React 18 SPA Frontend
* **Direct Browser Launch**: `frontend/index.html` mounts React 18 JSX immediately in any web browser without needing npm or Node.js.
* **Standard Vite React Project**: `frontend-react/` includes complete React component structure, build scripts, and Vite dev server configs.

---

## 🚀 How to Run the Project

### Prerequisites
* **Java Development Kit (JDK 17 or higher)**
* **Apache Maven 3.8+** (or use your IDE's built-in Maven runner like IntelliJ IDEA / Eclipse / VS Code)
* **MySQL 8.0+** *(Optional - the application defaults to embedded H2 in-memory DB so you can run it immediately without MySQL setup)*
* Any modern web browser (Chrome, Firefox, Edge, Safari)

---

### Step 1: Run Product Service (Port 8081)

Open a terminal or prompt:
```bash
cd product-service
mvn spring-boot:run
```
*(Or open `product-service` in IntelliJ IDEA / Eclipse and run `ProductServiceApplication.java`)*

Verify Product Service is running:
* **API URL**: `http://localhost:8081/api/products`
* **H2 Database Console**: `http://localhost:8081/h2-console` (JDBC URL: `jdbc:h2:mem:product_db`, Username: `sa`, Password: empty)

---

### Step 2: Run Order Service (Port 8082)

Open a second terminal window:
```bash
cd order-service
mvn spring-boot:run
```
*(Or run `OrderServiceApplication.java`)*

Verify Order Service is running:
* **API URL**: `http://localhost:8082/api/orders`
* **H2 Database Console**: `http://localhost:8082/h2-console` (JDBC URL: `jdbc:h2:mem:order_db`, Username: `sa`, Password: empty)

---

### Step 3: Open the React Frontend

You have **two easy options** to run the React frontend:

#### Option A: Instant Run (Zero Setup / No Node.js required)
Simply double-click `frontend/index.html` to open it in your browser. It runs React 18 directly!

#### Option B: Vite Dev Server (If Node.js / npm is installed)
```bash
cd frontend-react
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

The React frontend includes:
1. **Live Microservices Health Monitor**: Shows green indicators when `product-service` (8081) and `order-service` (8082) are online.
2. **Shop Catalog**: Browse items, search in real-time, filter categories, and add to cart with animated state updates.
3. **Cart & Checkout**: Slide-over drawer that submits live orders to Port 8082.
4. **Product Manager (Admin)**: Create, edit, and delete products in the database.
5. **Orders & Tracking**: Live status updates (e.g. from `CONFIRMED` to `SHIPPED` or `CANCELLED`).
6. **Architecture Info Tab**: Visual diagram and microservice design explanation.

---

### Switching to MySQL Database (Production Mode)

1. Open your MySQL client (MySQL Workbench, phpMyAdmin, or CLI) and execute the SQL scripts:
   - `database/product_db_schema.sql`
   - `database/order_db_schema.sql`

2. Run the microservices with the `mysql` profile:
```bash
# Product Service
mvn spring-boot:run -Dspring-boot.run.profiles=mysql

# Order Service
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```
*(Configure username and password in `application-mysql.properties` if different from `root`/`root`)*

---

## 📡 API Testing with cURL / Postman

### 1. Place a New Order
```bash
curl -X POST http://localhost:8082/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Alice Smith",
    "customerEmail": "alice@example.com",
    "shippingAddress": "456 Tech Park, New York",
    "items": [
      {
        "productId": 1,
        "quantity": 1
      },
      {
        "productId": 3,
        "quantity": 2
      }
    ]
  }'
```

### 2. Get All Products
```bash
curl -X GET http://localhost:8081/api/products
```

---

## 🎓 College Viva / Project Interview Q&A

### Q1: Why use 2 microservices instead of a single Monolith application?
**Answer**: 
1. **Independent Scalability**: In real-world e-commerce, product catalog reads occur 100x more frequently than order placements. With microservices, we can scale the Product Service independently of the Order Service.
2. **Fault Isolation**: If the Order Service experiences high traffic or maintenance, users can still browse and search the product catalog uninterrupted.
3. **Database Decoupling**: Each service manages its own bounded context and database (`Database-per-Service` pattern), eliminating single points of database failure.

### Q2: Why use React for the frontend in a Microservices project?
**Answer**: 
React's component-based architecture and state hooks (`useState`, `useEffect`, `useMemo`) make it easy to asynchronously consume multiple independent REST APIs simultaneously. It enables real-time inventory synchronization, instant cart recalculations, and dynamic status polling without full page reloads.

### Q3: How do the two microservices communicate?
**Answer**: 
Synchronous communication over HTTP REST API using Spring's `RestTemplate` (or `WebClient`). When a user places an order on `Order Service` (Port 8082), it calls `GET /api/products/{id}` on `Product Service` (Port 8081) to verify product existence, validate current price, and verify stock availability before saving the order and calling `POST /api/products/{id}/reduce-stock`.

### Q4: What happens when an order is cancelled?
**Answer**: 
The `Order Service` updates the order status to `CANCELLED` and makes a REST call to `Product Service` via `POST /api/products/{id}/restore-stock?quantity={qty}`, returning the reserved items back into available inventory.
"# microservice_amirthalingam" 
"# microservice_amirthalingam" 
