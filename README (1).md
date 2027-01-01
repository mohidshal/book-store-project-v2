# Old Diploma & College Books Verified Store

A student-built book marketplace intended to help students discover and purchase old diploma and college textbooks. The project contains three role-based applications: **Admin Panel**, **Seller Panel**, and **Buyer Panel**.

> [!IMPORTANT]
> The Admin, Seller, and Buyer codebases were supplied as separate applications. Their main screens and API features are documented here, but the supplied source does **not yet form a fully integrated end-to-end marketplace**. The panels currently have differences in their book and order schemas, the Admin and Buyer APIs both default to port `5001`, and Admin user management queries a different collection name from the Buyer registration flow. This README distinguishes the current implementation from the recommended integrated design.

## Table of contents

- [1. Project objectives](#1-project-objectives)
- [2. Technology stack](#2-technology-stack)
- [3. Applications and responsibilities](#3-applications-and-responsibilities)
- [4. Current system architecture](#4-current-system-architecture)
- [5. System flowcharts](#5-system-flowcharts)
- [6. Recommended repository structure](#6-recommended-repository-structure)
- [7. Local development setup](#7-local-development-setup)
- [8. Local service ports](#8-local-service-ports)
- [9. API overview](#9-api-overview)
- [10. Architecture and integration status](#10-architecture-and-integration-status)
- [11. Recommended integrated architecture](#11-recommended-integrated-architecture)
- [12. Suggested integration sequence](#12-suggested-integration-sequence)
- [13. Manual testing checklist](#13-manual-testing-checklist)
- [14. Security and repository hygiene](#14-security-and-repository-hygiene)
- [15. Project status](#15-project-status)

## 1. Project objectives

- Provide one place for students to browse available old college and diploma books.
- Allow sellers to register and manage their book listings and stock.
- Allow buyers to register, browse books, manage a cart, place orders, and view order status.
- Give an administrator tools to oversee sellers, book approvals, reports, users, and marketplace statistics.

## 2. Technology stack

| Layer | Technologies found in the code |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), `bcrypt` / `bcryptjs` password hashing |
| Image uploads | Multer (Seller Panel) |
| Cross-origin requests | CORS |

## 3. Applications and responsibilities

| Application | Main users | Capabilities present in the supplied code |
|---|---|---|
| **Admin Panel** | Administrator | Admin login; dashboard statistics; seller listing and block/unblock/delete actions; book moderation with approve/reject actions; user listing and block/unblock/delete actions; report listing, resolution, and deletion. |
| **Seller Panel** | Sellers | Seller registration and login; protected seller dashboard; create, edit, delete, and update stock for the seller's own books; upload book images; view Seller-format orders and update their status. |
| **Buyer Panel** | Buyers | Buyer registration and login; book catalogue, search, category/condition filters and price sorting; book details; browser-persisted cart; Cash on Delivery checkout; account/profile actions; order history and status-progress display. |

### 3.1 Admin Panel

**Frontend:** `admin/public/index.html`, `admin/public/js/admin.js`, `admin/public/css/admin.css`  
**Backend:** `admin/server.js`, `admin/routes/`, `admin/models/Report.js`, `admin/middleware/adminAuth.js`

The Admin interface provides:

- Login using `ADMIN_EMAIL` and `ADMIN_PASSWORD` from environment configuration.
- Dashboard metrics for sellers, users, books, pending/approved/rejected books, orders, open reports, delivered revenue, orders by status, and top sellers.
- User listing and block/unblock/delete actions.
- Seller listing, book counts, and block/unblock/delete actions.
- Book moderation with Approved/Rejected actions.
- Report listing, resolution, and deletion.

Admin tokens are signed using `ADMIN_JWT_SECRET` and are issued for one day. Admin-protected routes use the `adminAuth` middleware.

**Important source dependency:** Admin routes such as `admin/routes/users.js`, `sellers.js`, `books.js`, and `stats.js` import Seller-side models from the repository root. `admin/server.js` also imports the root Seller error handler. Preserve the Seller backend files at the repository root, or update these relative imports after changing the folder structure.

### 3.2 Seller Panel

**Frontend:** root `public/`  
**Backend:** root `server.js`, `routes/`, `models/`, and `middleware/`

The Seller interface provides:

- Seller registration, login, and authenticated profile retrieval.
- Seller-specific book management: add, edit, delete, and stock update.
- Image upload through Multer. A book route accepts up to four image files; the upload middleware limits each file to 2 MB and checks for an image MIME type.
- Seller-specific order listing and status updates.

Seller JWTs use `JWT_SECRET`; the authentication middleware places the authenticated seller ID on `req.sellerId`. Book and order routes scope queries to that seller ID.

### 3.3 Buyer Panel

**Frontend:** `index.html`, `login.html`, `register.html`, `app.js`, `auth.js`, `buyer-session.js`, and `style.css`  
**Backend:** Buyer API `server.js`, `routes/`, `models/`, and `middleware/` (recommended location: `buyer/api/`)

The Buyer interface provides:

- Buyer registration and login.
- Catalogue browsing, title/author/category search, category and condition filters, and price sorting.
- Book detail display and a cart saved in browser `localStorage`.
- Authenticated checkout using Cash on Delivery.
- Buyer profile retrieval/update and password change.
- Buyer order history and a progress display based on order status.

The Buyer API checks requested book IDs and quantities during checkout, checks available stock on the server, and creates the order while reducing stock inside a MongoDB transaction. It currently accepts COD only and sets the delivery fee to zero.

### 3.4 Important feature boundaries

- Buyer checkout currently accepts **Cash on Delivery (COD) only**. The API sets the delivery fee to `0` because no delivery-fee rule is implemented.
- Buyer order creation uses a MongoDB transaction. A MongoDB replica set or a compatible MongoDB Atlas deployment is required for transaction support.
- The Buyer interface can display order tracking statuses, but the supplied Seller API's order routes use a different order schema. Seller status updates are therefore **not yet connected** to Buyer-created orders.
- Admin report submission is available at `POST /api/admin/reports/submit`, but the supplied Buyer/Seller frontend code does not contain a report-submission form wired to it.
- Admin block actions write a block flag, but the supplied Seller and Buyer authentication flows do not consistently reject blocked accounts yet.

## 4. Current system architecture

The supplied project has three Express applications:

1. **Seller application** — serves its frontend from `public/`, exposes `/api/auth`, `/api/books`, and `/api/orders`, and connects to MongoDB using the root `.env`.
2. **Admin application** — serves the Admin frontend from `admin/public/`, exposes routes under `/api/admin`, and imports Seller models and the Seller error handler from the repository root.
3. **Buyer application** — has a standalone static frontend and a separate API application. Its API exposes `/api/buyers`, `/api/books`, and `/api/orders`. The Buyer API server currently exposes API routes only; it does not serve the Buyer HTML frontend.

The three applications can be started as separate processes after resolving the port conflict, but they are not yet one end-to-end marketplace. Their database collections and schemas need to be aligned.

### 4.1 Current application context diagram

```mermaid
flowchart TB
    AdminUser([Administrator]) --> AdminUI[Admin Panel UI]
    SellerUser([Seller]) --> SellerUI[Seller Panel UI]
    BuyerUser([Buyer]) --> BuyerUI[Buyer Panel UI]

    AdminUI --> AdminAPI[Admin Express API<br/>Port 5001 by default]
    SellerUI --> SellerAPI[Seller Express API<br/>Port 5000 by default]
    BuyerUI --> BuyerAPI[Buyer Express API<br/>Port 5001 by default]

    AdminAPI --> SellerCollections[(Seller-side MongoDB models<br/>Sellers / Books / Orders)]
    AdminAPI --> Reports[(Admin Reports collection)]
    SellerAPI --> SellerCollections
    BuyerAPI --> BuyerCollections[(Buyer-side MongoDB models<br/>Buyers / Books / Orders)]

    SellerCollections -. "Schemas and database access need alignment" .-> BuyerCollections
    BuyerAPI -. "Port 5001 conflicts with Admin" .-> AdminAPI
```

The dashed links represent integration work that is still required; they do not represent a completed connection.

## 5. System flowcharts

These diagrams use Mermaid syntax. GitHub renders Mermaid diagrams directly inside Markdown files, so they can be viewed on the repository page without downloading separate images.

### 5.1 Buyer journey — catalogue to order tracking

```mermaid
flowchart TD
    Start([Buyer opens store]) --> Auth{Already signed in?}
    Auth -- No --> LoginOrRegister[Register or log in]
    LoginOrRegister --> Catalogue
    Auth -- Yes --> Catalogue[Load book catalogue from Buyer API]

    Catalogue --> Search[Search / filter / sort books]
    Search --> Details[Open book details]
    Details --> Add{Add to cart?}
    Add -- No --> Search
    Add -- Yes --> Cart[Update cart in browser localStorage]
    Cart --> More{Continue shopping?}
    More -- Yes --> Search
    More -- No --> Checkout[Open checkout]
    Checkout --> SignedIn{Buyer authenticated?}
    SignedIn -- No --> LoginOrRegister
    SignedIn -- Yes --> Delivery[Enter delivery information]
    Delivery --> Payment[Select Cash on Delivery]
    Payment --> Validate[Buyer API validates items, quantities, and stock]
    Validate --> Valid{All items available?}
    Valid -- No --> Error[Show checkout error and update cart]
    Error --> Cart
    Valid -- Yes --> Transaction[MongoDB transaction reduces stock and creates order]
    Transaction --> Success[Show order confirmation]
    Success --> History[Load My Orders]
    History --> Tracking[Display order status progress]
    Tracking --> End([End])
```

**Current implementation note:** Buyer tracking displays the status stored on Buyer-format orders. Seller status updates currently target Seller-format orders, so the two status flows still need to be connected through a shared Order model.

### 5.2 Seller journey — listing and managing books

```mermaid
flowchart TD
    Start([Seller opens Seller Panel]) --> Auth{Has an account?}
    Auth -- No --> Register[Register seller and shop]
    Register --> Login[Log in]
    Auth -- Yes --> Login
    Login --> Token[Seller API issues JWT]
    Token --> Dashboard[Open seller dashboard]
    Dashboard --> Choice{Choose an action}

    Choice -- Add book --> AddForm[Enter book information and upload images]
    AddForm --> Create[Seller API creates book record]
    Create --> Pending[Recommended integrated state: Pending approval]
    Pending -. "Requires shared approval field and model" .-> AdminReview[Admin reviews listing]

    Choice -- Edit book --> Edit[Update own book details]
    Choice -- Update stock --> Stock[Change stock quantity]
    Choice -- Delete book --> Delete[Delete own book and images]
    Choice -- Manage orders --> Orders[Load Seller-format orders]
    Orders --> Status[Update order status]
    Status -. "Needs common Order schema" .-> BuyerTracking[Buyer sees updated tracking status]

    Edit --> Dashboard
    Stock --> Dashboard
    Delete --> Dashboard
    AdminReview --> Dashboard
    BuyerTracking --> Dashboard
```

The Pending approval state in this diagram is the recommended integrated workflow. The supplied Seller create route does not currently implement a fully shared moderation lifecycle with the Buyer catalogue.

### 5.3 Admin journey — moderation and oversight

```mermaid
flowchart TD
    Start([Administrator opens Admin Panel]) --> Login[Enter configured Admin email and password]
    Login --> Valid{Credentials valid?}
    Valid -- No --> LoginError[Show login error]
    LoginError --> Login
    Valid -- Yes --> JWT[Admin API issues Admin JWT]
    JWT --> Dashboard[Load dashboard statistics]
    Dashboard --> Select{Select management area}

    Select -- Sellers --> SellerList[View sellers and book counts]
    SellerList --> SellerAction{Choose action}
    SellerAction -- Block / unblock --> SellerBlock[Write isBlocked flag]
    SellerAction -- Delete --> SellerDelete[Delete seller and their books]

    Select -- Users --> UserList[Read records from users collection]
    UserList --> UserAction{Choose action}
    UserAction -- Block / unblock --> UserBlock[Write user block flag]
    UserAction -- Delete --> UserDelete[Delete user record]

    Select -- Books --> BookList[View submitted books]
    BookList --> Decision{Approve or reject?}
    Decision -- Approve --> Approve[Set approval = Approved]
    Decision -- Reject --> Reject[Set approval = Rejected]

    Select -- Reports --> Reports[View submitted reports]
    Reports --> ReportAction{Resolve or delete?}
    ReportAction -- Resolve --> Resolve[Set status = Resolved]
    ReportAction -- Delete --> ReportDelete[Delete report]

    SellerBlock --> Dashboard
    SellerDelete --> Dashboard
    UserBlock --> Dashboard
    UserDelete --> Dashboard
    Approve --> Dashboard
    Reject --> Dashboard
    Resolve --> Dashboard
    ReportDelete --> Dashboard
```

**Current implementation note:** the Admin user page reads the `users` collection, whereas Buyer registration writes to `buyers`. Admin account actions also need to be enforced by Seller and Buyer authentication before they provide effective account blocking.

### 5.4 Recommended final book and order lifecycle

This diagram shows the target cross-panel flow after the shared models and route integrations are completed. It is not a description of the current fully working system.

```mermaid
flowchart TD
    Seller([Seller]) --> Submit[Create or update book listing]
    Submit --> Pending[(Book status: Pending)]
    Pending --> Admin([Admin])
    Admin --> Review{Listing acceptable?}
    Review -- No --> Rejected[(Book status: Rejected)]
    Review -- Yes --> Approved[(Book status: Approved and active)]
    Approved --> Catalogue[Buyer catalogue displays in-stock approved book]
    Catalogue --> Cart[Buyer adds book to cart]
    Cart --> Checkout[Buyer submits COD checkout]
    Checkout --> Stock{Stock available?}
    Stock -- No --> Retry[Return stock error to Buyer]
    Retry --> Cart
    Stock -- Yes --> Order[(Create shared Order and reduce stock)]
    Order --> SellerOrder[Seller sees relevant order items]
    SellerOrder --> UpdateStatus[Seller updates order status]
    UpdateStatus --> SharedStatus[(Persist status on shared order)]
    SharedStatus --> BuyerTracking[Buyer sees updated tracking]
    SharedStatus --> AdminStats[Admin dashboard aggregates order data]
```

### 5.5 Diagram notes

- Mermaid source is kept editable in this README.
- The current-state diagrams describe the supplied application split and role workflows.
- The final lifecycle diagram describes the recommended target workflow; it should not be treated as proof that cross-panel integration is already complete.

## 6. Recommended repository structure

Use one root-level Seller application, keep the Admin application in `admin/`, and place the Buyer application in its own `buyer/` folder. This preserves the relative imports used by the Admin code and prevents Buyer files from overwriting Seller files.

```text
repository/
├── README.md                     # Complete project documentation and flowcharts
├── package.json                  # Seller API / root application
├── server.js                     # Seller API server
├── .env.example
├── models/                       # Seller-side Seller, Book, Order models
├── routes/                       # Seller auth, books, orders routes
├── middleware/                   # Seller auth, upload, error handler
├── public/                       # Seller frontend
├── uploads/                      # Runtime image uploads (not committed)
│
├── admin/
│   ├── server.js
│   ├── .env.example
│   ├── models/                   # Admin Report model
│   ├── routes/
│   ├── middleware/
│   └── public/
│
└── buyer/
    ├── index.html
    ├── login.html
    ├── register.html
    ├── app.js
    ├── auth.js
    ├── buyer-session.js
    ├── style.css
    └── api/
        ├── package.json
        ├── server.js
        ├── models/
        ├── routes/
        ├── middleware/
        └── seedBooks.js
```

This is the **recommended merged layout**, not a claim that the supplied archives already have these exact paths. In particular, the Admin server imports the root Seller models and root `middleware/errorHandler.js`, so the Seller backend files need to remain at the repository root unless those imports are deliberately changed. The Buyer API is shown inside `buyer/api/` to keep its backend separate from the Buyer static frontend.

## 7. Local development setup

### 7.1 Prerequisites

- Node.js and npm
- MongoDB local instance or MongoDB Atlas
- Git
- A browser; VS Code Live Server can be used to serve the Buyer HTML frontend

### 7.2 Seller Panel (root application)

1. Place the Seller Panel backend files (`server.js`, `package.json`, `models/`, `routes/`, `middleware/`, and `public/`) at the repository root.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and configure the values:

   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/book_seller_panel
   JWT_SECRET=replace-with-a-long-random-secret
   ```

4. Start the Seller Panel:

   ```bash
   npm start
   ```

5. Open `http://localhost:5000`.

Optional demo data:

```bash
npm run seed
```

The seed script creates the demo seller `demo@seller.com` with password `123456`, sample books, and sample Seller-format orders. Use this only in a local demonstration database.

### 7.3 Admin Panel

The Admin server is designed to run from the repository root after the Seller models and middleware are in place.

1. Copy `admin/.env.example` to `admin/.env`.
2. Set the Admin configuration. `MONGO_URI` should point to the database containing the Seller collections used by the Admin routes.

   ```env
   ADMIN_PORT=5001
   MONGO_URI=mongodb://127.0.0.1:27017/book_seller_panel
   ADMIN_EMAIL=admin@bookstore.com
   ADMIN_PASSWORD=replace-with-a-strong-password
   ADMIN_JWT_SECRET=replace-with-a-long-random-secret
   ```

3. From the repository root, start the Admin Panel:

   ```bash
   node admin/server.js
   ```

4. Open `http://localhost:5001`.

The Admin code does not include its own `package.json`; it reuses the root Node dependencies and the root Seller error-handler/model files. Do not start it until the required root files are present.

### 7.4 Buyer Panel

After placing the Buyer frontend files in `buyer/` and the API files in `buyer/api/`:

1. Install the Buyer API dependencies:

   ```bash
   cd buyer/api
   npm install
   ```

2. Create `buyer/api/.env` with a port that does not conflict with the Admin Panel:

   ```env
   PORT=5002
   MONGO_URI=mongodb://127.0.0.1:27017/book_buyer_panel
   JWT_SECRET=replace-with-a-long-random-secret
   ```

3. Start the Buyer API:

   ```bash
   npm start
   ```

4. Update the API constants in `buyer/app.js` to use port `5002`:

   ```javascript
   const API_URL = "http://localhost:5002/api/books";
   const ORDERS_API_URL = "http://localhost:5002/api/orders";
   const BUYERS_API_URL = "http://localhost:5002/api/buyers";
   ```

   Also change the hard-coded Buyer API URLs in `buyer/auth.js` (`API_URL`) and `buyer/buyer-session.js` (`BUYER_API`) from port `5001` to port `5002`. All Buyer frontend API URL declarations must use the same Buyer API host and port.

5. Serve `buyer/index.html` with VS Code Live Server or another static-file server. The Buyer API server itself does not currently serve the Buyer HTML/CSS/JS files.
6. Optional sample catalogue data can be inserted by running `node seedBooks.js` from `buyer/api/` after configuring the database.

> The separate Buyer database shown above is useful for running the Buyer code independently. It will **not automatically display Seller-created listings**. To make the full marketplace work, unify the data models and database access as described in [Architecture and integration status](#10-architecture-and-integration-status).

## 8. Local service ports

| Service | Recommended local port | Supplied default |
|---|---:|---:|
| Seller API + Seller frontend | `5000` | `5000` |
| Admin API + Admin frontend | `5001` | `5001` |
| Buyer API | `5002` | `5001` |
| Buyer frontend | Live Server / static server | Not served by Buyer API |

The Buyer API and Admin Panel both default to port `5001` in the supplied source. Change the Buyer API to `5002` (or choose another free port) and update the Buyer frontend API URLs before running all panels together.

## 9. API overview

The following endpoints are mounted by the supplied source. Protected endpoints require a valid Bearer token for the relevant role.

### 9.1 Seller API (`/api`)

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register a seller |
| `POST` | `/api/auth/login` | Seller login |
| `GET` | `/api/auth/me` | Get the authenticated seller |
| `GET` | `/api/books` | List the authenticated seller's books |
| `POST` | `/api/books` | Add a book with image uploads |
| `PUT` | `/api/books/:id` | Edit a seller-owned book |
| `PUT` | `/api/books/:id/stock` | Update stock |
| `DELETE` | `/api/books/:id` | Delete a seller-owned book |
| `GET` | `/api/orders` | List orders matching the Seller order schema |
| `PUT` | `/api/orders/:id/status` | Update a Seller-format order status |

### 9.2 Buyer API (`/api`)

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/buyers/register` | Register a buyer |
| `POST` | `/api/buyers/login` | Buyer login |
| `GET` | `/api/buyers/me` | Get the authenticated buyer profile |
| `PUT` | `/api/buyers/me` | Update buyer profile |
| `PUT` | `/api/buyers/change-password` | Change buyer password |
| `GET` | `/api/books` | List active, in-stock Buyer-schema books; supports search/filter/sort query parameters |
| `GET` | `/api/books/:id` | Get one active book's details |
| `POST` | `/api/orders` | Place an authenticated COD order |
| `GET` | `/api/orders/my-orders` | Get the authenticated buyer's order history |
| `GET` | `/api/orders/:id` | Get one order owned by the authenticated buyer |

### 9.3 Admin API (`/api/admin`)

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/admin/login` | Admin login |
| `GET` | `/api/admin/stats` | Dashboard counts and order/seller summaries |
| `GET` | `/api/admin/users` | List records from the `users` collection and order-derived buyer summary |
| `PUT` | `/api/admin/users/:id/block` | Set a user block flag |
| `DELETE` | `/api/admin/users/:id` | Delete a user record |
| `GET` | `/api/admin/sellers` | List sellers and book counts |
| `PUT` | `/api/admin/sellers/:id/block` | Set a seller block flag |
| `DELETE` | `/api/admin/sellers/:id` | Delete a seller and that seller's books |
| `GET` | `/api/admin/books` | List books for moderation |
| `PUT` | `/api/admin/books/:id/approval` | Set book approval to `Approved` or `Rejected` |
| `POST` | `/api/admin/reports/submit` | Submit a report; this endpoint is public in the supplied code |
| `GET` | `/api/admin/reports` | List reports (Admin token required) |
| `PUT` | `/api/admin/reports/:id/resolve` | Mark a report as resolved |
| `DELETE` | `/api/admin/reports/:id` | Delete a report |

## 10. Architecture and integration status

This section records the architecture found in the supplied code and separates the **current implementation** from the **recommended integrated design**. Address these items before presenting the project as a fully integrated marketplace.

### 10.1 Port conflict

| Process | Default port in source |
|---|---:|
| Seller server | `5000` |
| Admin server | `5001` (`ADMIN_PORT` / `PORT`) |
| Buyer API server | `5001` (`PORT`) |

The Admin and Buyer APIs cannot both listen on `5001` on the same machine. A simple local development arrangement is Seller `5000`, Admin `5001`, and Buyer API `5002`.

After changing the Buyer API port, update all Buyer frontend URL declarations in `buyer/app.js` (`API_URL`, `ORDERS_API_URL`, and `BUYERS_API_URL`), `buyer/auth.js` (`API_URL`), and `buyer/buyer-session.js` (`BUYER_API`). All Buyer requests must target the same Buyer API host and port.

### 10.2 Book model and collection mismatch

Both Seller and Buyer models refer to a MongoDB collection named `books`, but they define different fields and query rules.

| Concern | Seller `models/Book.js` | Buyer `buyer/api/models/Book.js` |
|---|---|---|
| Collection | Mongoose default `books` | Explicit collection `books` |
| Seller reference | `seller` ObjectId referencing Seller | No seller ObjectId field; uses `sellerName` text |
| Category | Not defined | Required |
| Listing activity | Not defined | `isActive`, default `true` |
| Images | Array of paths, commonly `/uploads/...` | Array of strings |
| Approval | Not defined in Seller schema | Not defined in Buyer schema |
| Price/stock/condition | Present | Present |

The Seller create route does not currently set the Buyer model's required `category` field or `isActive` field. The Buyer catalogue API queries `{ isActive: true, stock: { $gt: 0 } }`. Consequently, Seller-created book documents are not guaranteed to appear in the Buyer catalogue.

The Admin moderation route writes an `approval` property, but the Buyer catalogue query does **not** require `approval: 'Approved'`. Approval is therefore not currently enforced as the Buyer listing gate.

**Recommended integration:** maintain one canonical Book model and collection shared by the three panels. Include the fields needed by all roles: Seller reference, category, image paths, price, stock, condition, `isActive`, and an approval state such as `Pending`, `Approved`, or `Rejected`. The Seller create flow should create books as Pending; the Admin should change the approval state; the Buyer catalogue should return only active, in-stock, Approved books. Populate the Seller reference when the frontend needs a shop name.

### 10.3 Order model and collection mismatch

Both Seller and Buyer order models use the MongoDB collection name `orders`, but their document formats are different.

| Concern | Seller `models/Order.js` | Buyer `buyer/api/models/Order.js` |
|---|---|---|
| Order shape | One `book` and one `seller` reference per order | One order contains an `items` array |
| Buyer identity | `buyerName`, `buyerPhone` text fields | `buyer` ObjectId referencing Buyer |
| Delivery details | `address` text | `shippingAddress` object |
| Amount | `totalPrice` | `subtotal`, `deliveryFee`, `total` |
| Payment | Not defined | `paymentMethod`, currently COD only |
| Status | Pending, Confirmed, Shipped, Delivered, Cancelled | Pending, Confirmed, Processing, Shipped, Delivered, Cancelled |

The Seller API queries `Order.find({ seller: req.sellerId })`; the Buyer API creates orders with a `buyer` and `items` array but no top-level `seller`. Seller order pages therefore do not automatically show Buyer-created orders. Admin statistics also aggregate Seller-format fields such as `totalPrice` and `seller`, which do not match the Buyer-format order documents.

**Recommended integration:** decide whether one Buyer order can contain books from multiple sellers. If yes, include the Seller reference in each order item and update Seller order queries to retrieve only the relevant items. If no, split a multi-seller cart into seller-specific orders. In either design, use a common status field and ensure Seller status updates modify the same order records that Buyer tracking reads. Update Admin reporting to aggregate the canonical order shape.

### 10.4 Buyer collection mismatch in Admin

The Buyer model explicitly stores documents in the `buyers` collection:

```javascript
collection: "buyers"
```

The Admin user routes and dashboard query the MongoDB collection named `users` directly. As supplied, Admin user management will not automatically list or block accounts created by the Buyer registration route.

**Recommended integration:** change Admin user-management and statistics routes to use the Buyer model / `buyers` collection, or intentionally migrate the Buyer model to the collection Admin expects. Use one consistent collection name everywhere.

### 10.5 Account blocking is not enforced consistently

The Admin Seller route writes `isBlocked` using `strict: false`, but the Seller schema does not declare the field and the Seller login route does not check it. The Buyer schema and Buyer auth routes also do not currently implement an Admin-managed block check.

**Recommended integration:** add an `isBlocked` Boolean to the canonical Seller and Buyer schemas and reject blocked accounts during login and/or in role-specific authentication middleware. Keep the Admin flag-writing logic and authentication checks consistent.

### 10.6 Reporting is API-only at present

The Admin backend has a public `POST /api/admin/reports/submit` route and Admin-protected list/resolve/delete routes. The supplied Buyer and Seller frontends do not call this submit endpoint. A report UI or a deliberate API-only workflow is still required.

### 10.7 Buyer static files are not served by its API server

The Buyer API `server.js` registers JSON API routes but does not call `express.static`. The Buyer HTML files need a separate static web server (for example, VS Code Live Server), or a static route must be added during integration.

### 10.8 Book image URL mismatch

The Seller upload route saves image paths such as `/uploads/<filename>`. The Buyer frontend's `getBookImage()` helper currently accepts a full `http://` or `https://` URL and otherwise falls back to a placeholder image. It does not currently convert the Seller-relative `/uploads/...` path into a URL pointing to the Seller server.

**Recommended integration:** define one public image URL strategy. For example, return an absolute image URL from the shared API, or have the Buyer frontend prefix the Seller server's public base URL when it receives a relative `/uploads/...` path. Ensure the Seller server exposes the upload directory and that the production storage location is publicly reachable.

## 11. Recommended integrated architecture

For the final marketplace, use one canonical MongoDB database for shared Seller, Buyer, Book, Order, and Report records. Keep the applications logically separated by route and frontend, but ensure they use the same model definitions for shared business entities.

```mermaid
flowchart LR
    AdminBrowser[Admin Browser] --> AdminApp[Admin Express App]
    SellerBrowser[Seller Browser] --> SellerApp[Seller Express App]
    BuyerBrowser[Buyer Browser] --> BuyerApp[Buyer Express API]

    AdminApp --> Database[(Shared MongoDB Database)]
    SellerApp --> Database
    BuyerApp --> Database

    Database --> Sellers[(sellers)]
    Database --> Buyers[(buyers)]
    Database --> Books[(books)]
    Database --> Orders[(orders)]
    Database --> Reports[(reports)]
```

This is the **recommended target architecture**. It requires the model and route work described in the integration gaps above; it is not a description of current database compatibility.

## 12. Suggested integration sequence

1. **Choose the repository layout.** Keep Seller backend files at the root, Admin files inside `admin/`, and Buyer files/API inside `buyer/` and `buyer/api/`.
2. **Resolve ports and environment configuration.** Use unique ports and keep secrets in ignored `.env` files.
3. **Create canonical shared models.** Agree on one Book schema, one Order schema, and one Buyer collection name before connecting the frontends.
4. **Complete book moderation.** Seller-created books should start Pending; Admin approval should persist; Buyer catalogue should query only Approved, active books with stock.
5. **Complete order ownership and status flow.** Seller order queries and updates must work with Buyer-created order records, including multi-seller baskets.
6. **Complete account governance.** Admin block/unblock actions must affect the actual Seller and Buyer accounts and must be checked at login/API authorization.
7. **Connect report submission and Buyer static hosting.** Add the UI or explicitly document alternative report submission, and serve the Buyer frontend.
8. **Test all user journeys** using the acceptance checklist below.

## 13. Manual testing checklist

Use this checklist after merging and integrating the three applications.

### Admin Panel

- [ ] Admin can log in with environment-configured credentials.
- [ ] Dashboard metrics load from the database used by the Seller and Buyer applications.
- [ ] Admin can see actual registered Buyers and Sellers.
- [ ] Blocking a Seller or Buyer prevents that account from authenticating or using protected routes.
- [ ] Admin can approve/reject a Seller-created book.
- [ ] Only approved, active, in-stock books appear in the Buyer catalogue.
- [ ] Admin can receive, resolve, and delete reports.

### Seller Panel

- [ ] Seller can register and log in.
- [ ] Seller can create a book with all canonical fields and images.
- [ ] New book appears as Pending until approved.
- [ ] Seller can edit/delete only their own books and update stock.
- [ ] Seller can see the relevant items/orders created from Buyer checkout.
- [ ] Seller status updates appear in Buyer order tracking.

### Buyer Panel

- [ ] Buyer can register, log in, update profile, and change password.
- [ ] Buyer sees only approved, active books with available stock.
- [ ] Search, filters, sorting, book details, and cart work.
- [ ] Checkout validates stock and places a COD order.
- [ ] Stock is reduced exactly once after successful order creation.
- [ ] Buyer sees order history and the latest Seller-managed status.
- [ ] Buyer cannot view another Buyer's order by changing the order ID.

### Repository and operations

- [ ] All services start on distinct ports.
- [ ] Each API connects to the intended MongoDB database.
- [ ] No `.env`, credentials, `node_modules`, or runtime uploads are committed.
- [ ] A fresh clone can be installed using the documented commands.

## 14. Security and repository hygiene

- Never commit real `.env` files, passwords, MongoDB connection strings, JWT secrets, or private credentials.
- Keep `.env.example` files with placeholder values only.
- The Buyer archive supplied for review contained a local `.env`; do not carry that file into the merged branch. Commit a placeholder `.env.example` instead. Rotate credentials if real secrets were ever pushed to a remote repository.
- Keep Admin, Seller, and Buyer JWT secrets separate, or define an intentional common token strategy with role claims and clear authorization checks. Admin and Seller APIs use separate JWT secrets; do not use one role's token as another role's authorization token.
- Use strong secrets and credentials outside local demonstrations. The seeded Seller password is for local testing only.
- The Seller upload middleware accepts image MIME types and limits each uploaded image to 2 MB; the route accepts up to four images per book. Production deployments should also validate file contents and use safe storage/serving rules.
- Admin report submission is public in the current implementation. Before production use, add suitable validation, rate limiting, and abuse controls.
- The Buyer order route uses MongoDB transactions. Ensure the selected MongoDB deployment supports transactions.
- Add `/uploads/`, `node_modules/`, and all `.env` files to `.gitignore` as appropriate.
- The current code does not include a complete automated test suite. Use the manual acceptance checklist and add automated tests as the project is integrated.

## 15. Project status

This repository documents a mid-term project implementation. Individual panel features are present, but cross-panel marketplace integration remains a separate task. In particular, the shared book lifecycle, order lifecycle, Buyer collection visibility, account blocking, and image URL strategy need to be aligned before the application can be considered a fully integrated marketplace.
