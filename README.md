# Bharat Tech Solutions - Refurbished Laptops & Repair Services

A modern, production-ready full-stack website for **Bharat Tech Solutions**, a refurbished laptop and repair business in India. Customers can browse inspected business laptops, view high-resolution photos and specifications, and place instant purchase or repair inquiries via **WhatsApp pre-filled messages**. Shop owners have access to a secure, private administration portal to manage listings, update photos, mark inventory as sold, and configure contact details across the site.

---

## 1. Features

- **Direct WhatsApp Ordering**: Seamless ordering with zero online payment gateway friction. Clicking "Order on WhatsApp" opens WhatsApp with laptop model, price (₹), and hardware specs pre-filled.
- **Dynamic Inventory**: Fast search by laptop model and processor, case-insensitive brand filters, in-stock priority sorting, and responsive gallery previews.
- **Repair Services Portal**: 6 dedicated repair service categories (display replacement, keyboards, battery/charging, SSD speed upgrades, Windows troubleshooting, and chip-level motherboard diagnostics) with instant WhatsApp estimate requests.
- **Shop Owner Admin Panel**:
  - Secure email + password authentication with rate limiting and constant-time bcrypt checks.
  - CRUD operations for laptops: name, brand, processor, RAM, storage, display, condition, warranty, price (₹), and up to 8 photos.
  - In-browser image compression using HTML5 Canvas (max 1600px, JPEG 0.82) to optimize upload speed and keep payloads under 4 MB.
  - One-click "Mark Sold" / "Back in Stock" toggle.
  - Live shop settings editor: shop name, WhatsApp order number (with auto `91` normalization), phone, address, and operating hours.
- **Interactive 3D Hero Laptop**: Pure procedural Three.js model with realistic chassis, keyboard well, glowing screen, ground contact shadow, slow auto-rotation, and touch drag interaction (no external 3D files or 404s).
- **Strict English UI**: 100% of the visible copy across customer pages, notifications, and the admin panel is in clear, professional English.
- **Zero AI Features**: Built strictly for speed, reliability, and human trust.

---

## 2. Tech Stack

- **Framework**: Next.js 14.2.35 (App Router), React 18, Plain JavaScript (no TypeScript)
- **Styling**: Modern Plain CSS (`app/globals.css`, no Tailwind or CSS-in-JS dependencies)
- **Database**: PostgreSQL on Supabase (queried via standard `pg` Pool with parameterized SQL)
- **Object Storage**: Supabase Storage public bucket (`laptop-photos`) via server-side REST API + local fallback for offline development
- **Security & Auth**: Edge-safe `jose` (JWT HS256) inside an `HttpOnly` cookie + `bcryptjs` (12 rounds)
- **3D Graphics**: `three` (r170)

---

## 3. Directory Structure

```text
├── .env.example                     # Environment template with documentation
├── .gitignore                       # Git ignore list (secrets, build artifacts, uploads)
├── jsconfig.json                    # Path alias configuration (@/*)
├── middleware.js                    # Edge middleware for CSRF validation and /admin protection
├── next.config.js                   # Next.js build options (eslint ignoreDuringBuilds)
├── package.json                     # Scripts and pinned dependencies
├── README.md                        # Documentation and deployment guide
├── schema.sql                       # Idempotent PostgreSQL schema and default settings
├── app/
│   ├── globals.css                  # Global styles, variables, typography, and utility classes
│   ├── layout.js                    # HTML document root, metadata, and font setup
│   ├── (site)/                      # Public Customer Route Group
│   │   ├── layout.js                # Public navbar, header, footer, and floating WhatsApp button
│   │   ├── page.js                  # Home page with 3D hero, featured laptops, and reviews
│   │   ├── laptops/
│   │   │   ├── page.js              # Searchable laptop list with brand filter
│   │   │   └── [id]/
│   │   │       ├── not-found.js     # 404 handler for invalid or missing laptop IDs
│   │   │       └── page.js          # Detailed specs table, gallery, and WhatsApp order CTA
│   │   ├── repair/
│   │   │   └── page.js              # 6 repair services cards with diagnostic CTA
│   │   └── contact/
│   │       └── page.js              # Shop address, operating hours, phone, and location guide
│   ├── admin/                       # Protected Owner Admin Route Group
│   │   ├── layout.js                # Top bar navigation (shown only when logged in) + noindex
│   │   ├── page.js                  # Inventory table (photo, specs, price, stock toggle, delete)
│   │   ├── login/
│   │   │   └── page.js              # Secure login form with rate-limit warnings
│   │   ├── products/
│   │   │   ├── new/page.js          # Add new laptop listing
│   │   │   └── [id]/page.js         # Edit existing laptop listing
│   │   └── settings/
│   │       └── page.js              # Business info and WhatsApp number configuration
│   └── api/admin/                   # Admin Server-Side API Handlers
│       ├── login/route.js           # Rate-limited auth, bcrypt comparison, and JWT cookie issue
│       ├── logout/route.js          # Session cookie cleanup
│       ├── upload/route.js          # Magic-byte file validation and Supabase/local upload
│       ├── settings/route.js        # GET and PUT business contact details
│       └── products/
│           ├── route.js             # POST new laptop with schema validation
│           └── [id]/route.js        # PUT, PATCH (stock toggle), and DELETE laptop
├── components/
│   ├── AdminRowActions.js           # Stock toggle (PATCH) and delete button with confirmation
│   ├── Gallery.js                   # Client-side photo gallery with thumbnails and emoji fallback
│   ├── Hero3D.js                    # Procedural 3D laptop with touch drag and damping
│   ├── LogoutButton.js              # Client logout trigger
│   ├── ProductCard.js               # Reusable laptop card with spec pills and WhatsApp CTA
│   ├── ProductForm.js               # Create/edit form with canvas image compression
│   └── SettingsForm.js              # Settings editor with phone number normalization
├── lib/
│   ├── auth.js                      # Password verification, hashing, and isOwner() session check
│   ├── db.js                        # Singleton PostgreSQL connection pool (pg)
│   ├── products.js                  # Queries, mutations, and product validation logic
│   ├── session.js                   # Edge-safe JWT signing and verification with jose
│   ├── settings.js                  # Settings store, phone normalization, and WhatsApp link builder
│   └── storage.js                   # Magic-bytes detection (JPEG/PNG/WEBP) and storage uploads
├── public/
│   └── uploads/.gitkeep             # Local upload storage directory placeholder
└── scripts/
    ├── setup.js                     # Migration script: runs schema.sql and seeds the owner row
    └── seed.js                      # Seeds 3 sample refurbished laptops (Dell, HP, Lenovo)
```

---

## 4. Supabase Setup Guide

### 1. Create a Supabase Project
1. Log in to [Supabase](https://supabase.com) and click **"New Project"**.
2. Select your organization, assign a project name (e.g., `bharat-tech-solutions`), set a strong database password, and choose your preferred cloud region (e.g., `South Asia (Mumbai)`).

### 2. Get the PostgreSQL Connection String
1. In your Supabase Project Dashboard, navigate to **Project Settings** (gear icon) -> **Database**.
2. Under **Connection string**, select **Node.js** or **Transaction Pooler** (recommended for serverless environments on port 6543).
3. Copy the URI. It will look like:
   ```text
   postgresql://postgres.[project-ref]:[YOUR-PASSWORD]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
   ```
4. Replace `[YOUR-PASSWORD]` with your real database password. Set this as `DATABASE_URL`.

### 3. Create the Public Storage Bucket
1. Go to the **Storage** section in the Supabase sidebar.
2. Click **"New bucket"**.
3. Bucket name: **`laptop-photos`** (exact match).
4. Toggle **"Public bucket"** to **ON** (allows public read access for laptop photos).
5. Click **Create bucket**.

### 4. Obtain Supabase API Credentials
1. In the sidebar, go to **Project Settings** -> **API**.
2. Copy the **Project URL** (e.g. `https://xyzcompany.supabase.co`). This is your `SUPABASE_URL`.
3. Under **Project API keys**, copy the **`service_role`** secret key (labeled *secret*). This is your `SUPABASE_SERVICE_KEY`.

---

## 5. Local Development Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Local Environment Variables
Create a `.env.local` file by copying the example:
```bash
cp .env.example .env.local
```
Fill in the credentials in `.env.local`:
```env
DATABASE_URL="postgresql://postgres.[ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres"
DATABASE_SSL="true"
SESSION_SECRET="your-secure-random-string-at-least-32-characters-long"
OWNER_EMAIL="owner@bharattech.in"
OWNER_PASSWORD="SecureOwnerPassword123!"
SUPABASE_URL="https://your-project-id.supabase.co"
SUPABASE_SERVICE_KEY="your-supabase-service-role-key"
SUPABASE_BUCKET="laptop-photos"
```

### Step 3: Run Database Setup & Seeding
Initialize the database tables and create the single owner account:
```bash
npm run setup
```
*(Expected output: "Database tables and indexes created / verified. Owner account initialized successfully")*

Insert sample refurbished laptops (Dell Latitude 5490, HP EliteBook 840 G5, Lenovo ThinkPad T480):
```bash
npm run seed
```

### Step 4: Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the customer website.
Navigate to [http://localhost:3000/admin](http://localhost:3000/admin) to log in to the owner portal.

---

## 6. Vercel Deployment Guide

1. **Push to GitHub**: Push your codebase to your GitHub repository.
2. **Import into Vercel**:
   - Log in to [Vercel](https://vercel.com).
   - Click **"Add New"** -> **"Project"** and import the repository.
   - Vercel automatically selects **Next.js** framework preset.
3. **Configure Environment Variables in Vercel**:
   In the Vercel project configuration, add the following **5 production environment variables**:
   - `DATABASE_URL`: Your Supabase PostgreSQL connection pooler string.
   - `DATABASE_SSL`: Set to `true`.
   - `SESSION_SECRET`: A random string of at least 32 characters (e.g. generated via `openssl rand -base64 32`).
   - `SUPABASE_URL`: Your Supabase project URL.
   - `SUPABASE_SERVICE_KEY`: Your Supabase `service_role` secret key.
   - `SUPABASE_BUCKET`: `laptop-photos`.

   > **Security Note**: Do **NOT** set `OWNER_EMAIL` or `OWNER_PASSWORD` in Vercel. Those credentials are used exclusively by the local setup script (`npm run setup`) and are never exposed to production.
4. **Deploy**:
   Click **Deploy**. Once built, your site will be live on your custom domain or `*.vercel.app` with dynamic edge caching and instant WhatsApp customer routing.

---

## 7. Security Architecture

1. **Brute Force & Rate Limiting Defense**:
   - The `/api/admin/login` route inspects client IP headers and queries `login_attempts`. If 5 failed attempts occur within 15 minutes, requests are blocked with HTTP 429.
   - Constant-time password hashing via `bcryptjs` ensures consistent execution time even if an account does not exist, mitigating timing-based user enumeration.
2. **CSRF Origin Protection**:
   - `middleware.js` inspects `Origin` and `Host` headers for all non-GET `/api/admin/*` mutations. Mismatched origins are rejected with HTTP 403.
3. **Session Hardening**:
   - Signed JSON Web Tokens (`jose`, HS256) are stored in an `HttpOnly`, `SameSite=Lax`, `Secure` (production) cookie named `bts_session` with a 7-day expiration.
   - Every admin API route independently verifies the session token using `isOwner()`.
4. **File Upload Verification**:
   - The upload handler never trusts file extensions or client-sent MIME headers. It inspects raw magic bytes (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WEBP `RIFF...WEBP`), generates cryptographically secure randomized filenames, and enforces a strict 4 MB cap.
5. **SEO & Privacy Controls**:
   - The `/admin` route group explicitly injects `robots: { index: false, follow: false }` metadata to prevent indexing by search engine crawlers.
