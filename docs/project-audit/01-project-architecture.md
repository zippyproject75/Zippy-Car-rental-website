# Project Architecture Audit

**Audit Date:** December 15, 2026

---

## 1. Technology Stack

### 1.1 Frontend Technology Stack

**Framework & Runtime:**
- **Next.js:** 16.4.2 (App Router with turbopack enabled)
- **React:** 19.3.1
- **React DOM:** 19.3.1
- **TypeScript:** 5.9.3
- **Node.js:** >=22

**Styling & UI:**
- **Tailwind CSS:** 4.3.3
- **@tailwindcss/postcss:** 4.3.3
- **next-themes:** 0.4.6 (installed but dark mode toggle not visible in UI)
- **lucide-react:** 1.60.0 (icons)
- **motion:** 14.4.0 (animations)

**Internationalization:**
- **next-intl:** 4.14.9

**Validation & Data:**
- **zod:** 4.6.7

**Date & Time:**
- **date-fns:** 4.4.0
- **@date-fns/tz:** 1.5.0
- **react-day-picker:** 10.0.2

**Authentication:**
- **@supabase/ssr:** 0.12.7
- **@supabase/supabase-js:** 2.119.0

**Analytics:**
- **@vercel/analytics:** 2.0.1

**Utilities:**
- **qrcode:** 1.5.4
- **sharp:** 0.35.5 (image processing)

**Testing:**
- **vitest:** 5.0.5
- **@playwright/test:** 1.64.1
- **@axe-core/playwright:** 4.14.0 (accessibility testing)

**Code Quality:**
- **eslint:** 9.39.5
- **eslint-config-next:** 16.4.2
- **oxfmt:** 0.74.0 (formatter)

**Package Manager:**
- **pnpm:** 10.34.3

### 1.2 Backend Technology Stack

**Framework:**
- **Fastify:** 5.6.2
- **TypeScript:** 5.9.3
- **Node.js:** >=22

**Database:**
- **postgres:** 4.1.0 (direct PostgreSQL connection via `postgres` package)

**Authentication:**
- **@supabase/ssr:** 0.12.7
- **@supabase/supabase-js:** 2.119.0

**HTTP Plugins:**
- **@fastify/cors:** 11.0.1
- **@fastify/cookie:** 11.0.2
- **@fastify/multipart:** 10.1.8

**Validation:**
- **zod:** 4.6.7

**Testing:**
- **vitest:** 5.0.5

**Code Quality:**
- **eslint:** 10.14.0
- **typescript-eslint:** 8.72.2

**Package Manager:**
- **pnpm:** 10.34.3

### 1.3 Database & Storage

**Database:**
- **Provider:** Supabase Postgres
- **Features:** Row Level Security (RLS), triggers, JSONB support
- **Connection:** Direct PostgreSQL connection string via `postgres` package

**Storage:**
- **Provider:** Supabase Storage
- **Buckets:** `vehicle-images` (default), `avatars` (subfolder within vehicle-images)
- **Access:** Public-read for images, server-only writes

---

## 2. Project Architecture

### 2.1 Overall Architecture

The project follows a **monorepo architecture** with two independently deployable applications:

```
Zippy-Car-rental-website/
├── frontend/          # Next.js 16 application
├── backend/           # Fastify 5 API
├── public/            # Shared static assets
├── docs/              # Documentation
└── plans/             # Planning documents
```

**Architecture Pattern:** Client-Server with separate frontend and backend

**Communication:**
- Frontend communicates with backend via Next.js API rewrites
- Backend serves at `/api/*` routes
- Next.js rewrites `/api/*` requests to the backend origin
- Cookies are used for authentication (HttpOnly, SameSite)

### 2.2 Architecture Diagram

```mermaid
graph TB
    subgraph "Client"
        User[User Browser]
    end
    
    subgraph "Frontend (Next.js 16)"
        Pages[App Router Pages]
        Components[React Components]
        API[API Routes / Rewrites]
        SSR[Server Components]
    end
    
    subgraph "Backend (Fastify 5)"
        Server[Fastify Server]
        Routes[API Routes]
        Auth[Auth Middleware]
        RateLimit[Rate Limiting]
    end
    
    subgraph "Supabase"
        SupabaseAuth[Supabase Auth]
        Postgres[PostgreSQL Database]
        Storage[Supabase Storage]
    end
    
    User --> Pages
    Pages --> Components
    Pages --> SSR
    Pages --> API
    API --> Server
    Server --> Routes
    Routes --> Auth
    Auth --> RateLimit
    Routes --> Postgres
    Routes --> Storage
    Routes --> SupabaseAuth
    SSR --> SupabaseAuth
    SSR --> Postgres
    
    style User fill:#e3f2fd
    style Pages fill:#bbdefb
    style Server fill:#ffe0b2
    style Postgres fill:#f3e5f5
    style SupabaseAuth fill:#e8f5e9
```

### 2.3 Data Flow

**Authentication Flow:**
1. User signs in via Supabase Auth (email/password or Google OAuth)
2. Supabase sets HttpOnly cookies on the frontend domain
3. Frontend sends requests with cookies
4. Backend validates cookies via Supabase SSR
5. Backend extracts user ID and role from database
6. Authorization checks performed based on role

**Enquiry Flow:**
1. User fills enquiry form on `/book` page
2. Frontend validates form with Zod
3. Frontend POSTs to `/api/enquiries`
4. Backend validates authentication (CUSTOMER role required)
5. Backend validates request with Zod
6. Backend checks rate limits
7. Backend looks up vehicle and location from database
8. Backend inserts enquiry with price snapshot
9. Backend returns success with enquiry ID

**Admin Vehicle Management Flow:**
1. Admin signs in via `/admin/login`
2. Admin accesses `/admin` dashboard
3. Admin views vehicle list via `GET /api/admin/vehicles`
4. Admin updates vehicle via `PATCH /api/admin/vehicles/:id`
5. Backend validates SUPER_ADMIN role and permissions
6. Backend updates database
7. Backend records activity in audit log
8. Backend returns updated vehicle data

---

## 3. Directory Structure

### 3.1 Root Directory

```
Zippy-Car-rental-website/
├── frontend/              # Next.js frontend application
├── backend/               # Fastify backend API
├── public/                # Shared static assets (images, logos)
├── docs/                  # Documentation
├── plans/                 # Planning documents
├── dist/                  # Build output (legacy vite)
├── src/                   # Legacy source files
├── node_modules/          # Root dependencies
├── index.html             # Legacy HTML entry
├── package.json           # Root package.json (scripts only)
├── package-lock.json      # Root lock file
├── pnpm-lock.yaml         # Root pnpm lock file
├── vite.config.ts         # Legacy Vite config
├── tsconfig.json          # Root TypeScript config
├── .gitignore             # Git ignore rules
├── .gitattributes         # Git attributes
├── .mise.toml             # Toolchain versions
├── .mcp.json              # MCP server config
├── AGENTS.md              # Agent instructions
├── CLAUDE.md              # Claude agent instructions
├── LICENSE                # MIT License
└── README.md              # Project README
```

### 3.2 Frontend Directory Structure

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router
│   │   ├── [locale]/           # Localized routes
│   │   │   ├── page.tsx        # Homepage
│   │   │   ├── layout.tsx      # Locale layout
│   │   │   ├── not-found.tsx   # 404 page
│   │   │   ├── [...rest]/      # Catch-all route
│   │   │   ├── about/          # About page
│   │   │   ├── account/        # Customer account
│   │   │   │   ├── page.tsx    # Dashboard
│   │   │   │   ├── profile/    # Profile management
│   │   │   │   ├── bookings/   # Booking history
│   │   │   │   └── loading.tsx # Loading state
│   │   │   ├── admin/          # Admin panel
│   │   │   │   ├── page.tsx    # Admin dashboard
│   │   │   │   ├── login/      # Admin login
│   │   │   │   ├── activity/   # Activity log
│   │   │   │   ├── slider/     # Slider management
│   │   │   │   └── coupons/    # Coupon management
│   │   │   ├── book/           # Enquiry form
│   │   │   ├── calculator/     # Price calculator
│   │   │   ├── cars/           # Vehicle pages
│   │   │   │   ├── page.tsx    # Fleet listing
│   │   │   │   └── [slug]/     # Vehicle detail
│   │   │   ├── contact/        # Contact page
│   │   │   ├── locations/      # Location pages
│   │   │   │   ├── page.tsx    # Locations listing
│   │   │   │   └── [branchId]/ # Location detail
│   │   │   ├── legal pages/    # Privacy, Terms, etc.
│   │   │   ├── login/          # Customer login
│   │   │   ├── signup/         # Customer signup
│   │   │   ├── forgot-password/
│   │   │   ├── reset-password/
│   │   │   └── faq/            # FAQ page
│   │   ├── auth/               # Auth callback
│   │   │   └── callback/route.ts
│   │   ├── api/                # API routes (rewrites)
│   │   ├── layout.tsx          # Root layout
│   │   ├── globals.css         # Global styles
│   │   ├── manifest.ts         # PWA manifest
│   │   ├── not-found.tsx       # 404 page
│   │   ├── opengraph-image.tsx # OG image generator
│   │   ├── robots.ts           # robots.txt
│   │   └── sitemap.ts          # Sitemap generator
│   ├── components/             # React components
│   │   ├── booking/            # Booking-related components
│   │   ├── layout/             # Layout components (Header, Footer)
│   │   ├── sections/           # Page sections
│   │   ├── transitions/        # Transition components
│   │   └── ui/                 # Reusable UI components
│   ├── data/                   # Static data
│   │   ├── booking.ts
│   │   ├── cars.ts             # Vehicle fleet data
│   │   ├── faqs.ts             # FAQ data
│   │   ├── legal/              # Legal document data
│   │   ├── navigation.ts       # Navigation structure
│   │   ├── pricing.ts          # Pricing data
│   │   └── site.ts             # Site configuration
│   ├── features/               # Feature modules
│   │   ├── account/            # Account features
│   │   ├── admin/              # Admin features
│   │   ├── auth/               # Auth features
│   │   ├── booking/            # Booking features
│   │   ├── calculator/         # Calculator features
│   │   ├── cars/               # Car features
│   │   └── maps/               # Maps features
│   ├── i18n/                   # Internationalization
│   │   ├── routing.ts          # Locale routing config
│   │   └── request.ts          # Next-intl config
│   ├── lib/                    # Utilities and libraries
│   │   ├── auth-api.ts
│   │   ├── auth-types.ts
│   │   ├── auth.ts
│   │   ├── catalog.ts          # Catalog API
│   │   ├── cn.ts
│   │   ├── contacts.ts
│   │   ├── content.ts
│   │   ├── coupons.ts
│   │   ├── customer-bookings.ts
│   │   ├── dates.ts
│   │   ├── env.ts              # Environment variables
│   │   ├── formatting.ts
│   │   ├── homepage-slider.ts
│   │   ├── jsonld.ts           # Structured data
│   │   ├── legal-metadata.ts
│   │   ├── page.ts
│   │   ├── pricing.ts
│   │   ├── routes.ts           # Route utilities
│   │   ├── security.ts
│   │   ├── seo.ts              # SEO metadata
│   │   ├── slider-api.ts
│   │   └── supabase/           # Supabase client
│   ├── messages/               # Translation files
│   │   ├── en.json             # English
│   │   ├── hi.json             # Hindi
│   │   └── mr.json             # Marathi
│   ├── services/               # API services
│   │   ├── coupon/
│   │   ├── coupons/
│   │   ├── enquiry/
│   │   └── slider/
│   ├── types/                  # TypeScript types
│   │   ├── car.ts
│   │   ├── content.ts
│   │   ├── site.ts
│   │   └── ...
│   ├── proxy.ts                # API proxy configuration
│   └── global.d.ts             # Global type declarations
├── public/                     # Static assets
│   └── images/                 # Images
│       ├── cars/               # Vehicle images
│       └── ...
├── tests/                      # Tests
│   ├── e2e/                    # E2E tests (Playwright)
│   └── unit/                   # Unit tests (Vitest)
├── scripts/                    # Build/util scripts
├── .env.example                # Environment template
├── .env.local                  # Local environment
├── .env.production             # Production environment
├── .gitignore
├── AGENTS.md
├── eslint.config.mjs
├── next.config.ts              # Next.js configuration
├── next-env.d.ts
├── package.json
├── playwright.config.ts        # Playwright config
├── postcss.config.mjs
├── pnpm-workspace.yaml
├── tsconfig.json
└── vitest.config.ts
```

### 3.3 Backend Directory Structure

```
backend/
├── src/
│   ├── auth/                   # Authentication & authorization
│   │   ├── audit.ts           # Activity logging
│   │   ├── authorization.ts   # Authorization helpers
│   │   ├── database.ts        # Database connection
│   │   ├── http.ts            # HTTP utilities
│   │   ├── permissions.ts     # Permission definitions
│   │   ├── rate-limit.ts      # Rate limiting
│   │   ├── security.ts        # Security utilities
│   │   └── session.ts         # Session management
│   ├── lib/                   # Backend utilities
│   │   └── storage.ts         # Storage helpers
│   ├── routes/                # API routes
│   │   ├── account.ts         # Customer account APIs
│   │   └── admin.ts           # Admin APIs
│   └── server.ts              # Fastify server entry
├── migrations/                # Database migrations
│   ├── 0001_rate_limit.sql
│   ├── 0002_supabase_and_operations.sql
│   ├── 0003_seed_home_delivery.sql
│   ├── 0004_preserve_excess_km_rate.sql
│   ├── 0005_global_slider_and_coupons.sql
│   └── 0006_customer_profile_avatar_and_enquiries_index.sql
├── scripts/                   # Utility scripts
│   ├── migrate.mjs            # Migration runner
│   ├── provision-owner.mjs    # Owner provisioning
│   ├── recover-owner.mjs      # Owner recovery
│   └── swap-admin.mjs         # Admin swap
├── tests/                     # Tests
│   ├── account.test.ts
│   └── auth.test.ts
├── docs/                      # Backend documentation
├── .env                       # Backend environment
├── .env.example
├── .gitignore
├── authentication-foundation.md  # Auth setup guide
├── eslint.config.mjs
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

---

## 4. Component Architecture

### 4.1 Frontend Component Structure

**Layout Components:**
- `Header` - Site navigation with auth state
- `Footer` - Site footer with links
- `Navigation` - Mobile navigation drawer

**Section Components:**
- `HeroNew` - Homepage hero with slider
- `RentalSearchBar` - Search bar for vehicles
- `CarGrid` - Vehicle listing grid
- `Reviews` - Customer reviews section
- `CinematicCta` - Call-to-action section

**UI Components:**
- `Button` - Reusable button
- `ButtonLink` - Link styled as button
- `Accordion` - Collapsible content
- `SectionHeading` - Section headers
- `JsonLd` - Structured data component
- `Modal` - Modal dialog
- `Toast` - Notification toast

**Feature Components:**
- `BookingForm` - Enquiry submission form
- `CarCard` - Vehicle card
- `CarDetail` - Vehicle detail page
- `PriceCalculator` - Price calculator
- `CouponInput` - Coupon code input
- `CustomerDashboard` - Customer account dashboard
- `BookingList` - Booking history list
- `AdminDashboard` - Admin dashboard
- `VehicleForm` - Vehicle management form
- `EnquiryList` - Enquiry management
- `SliderManager` - Homepage slider management
- `CouponManager` - Coupon management

### 4.2 State Management

**Authentication State:**
- Managed by Supabase Auth
- Session stored in HttpOnly cookies
- User data fetched from backend via `/api/auth/session`
- No client-side state management library (Redux, Zustand, etc.)

**Application State:**
- Server components fetch data directly
- Client components use React hooks for local state
- No global state management library
- URL parameters used for filtering/sorting

**Form State:**
- React Hook Form patterns (manual implementation)
- Zod for validation
- Controlled components

---

## 5. Routing Architecture

### 5.1 Frontend Routing

**Router:** Next.js App Router (file-based routing)

**Locale Strategy:**
- Path-based localization: `/[locale]/...`
- Default locale: English (unprefixed `/`)
- Supported locales: `en`, `hi`, `mr`
- Locale detection from URL, cookie, or Accept-Language header

**Route Structure:**
```
/                          → English homepage
/hi                        → Hindi homepage
/mr                        → Marathi homepage
/cars                      → English fleet listing
/hi/cars                   → Hindi fleet listing
/cars/fronx                → English vehicle detail
/hi/cars/fronx             → Hindi vehicle detail
/account                   → Customer dashboard (auth required)
/admin                     → Admin dashboard (auth required)
```

**Route Protection:**
- Customer routes: Server-side session check
- Admin routes: Server-side session + role check
- Middleware pattern not used (auth checks in page components)

### 5.2 Backend Routing

**Router:** Fastify route registration

**Route Prefix:** `/api`

**Route Organization:**
- Public routes: `/api/public/*`, `/api/auth/*`
- Customer routes: `/api/account/*`, `/api/enquiries`
- Admin routes: `/api/admin/*`

**Route Protection:**
- `requireCustomer()` middleware for customer routes
- `requireOwner()` middleware for admin routes
- Permission-based authorization via `isAllowedPermission()`

---

## 6. Database Architecture

### 6.1 Database Schema

**Tables:**

1. **user_roles** - User role assignments
   - user_id (UUID, PK, FK to auth.users)
   - role (text: SUPER_ADMIN, CUSTOMER)
   - created_at, updated_at

2. **customer_profiles** - Customer profile data
   - user_id (UUID, PK, FK to auth.users)
   - display_name (varchar)
   - phone (varchar)
   - avatar_path (text)
   - created_at, updated_at

3. **vehicles** - Vehicle catalog
   - id (UUID, PK)
   - slug (text, unique)
   - make, model, display_name
   - variant, unit_identifier
   - fuel_type, transmission
   - seating_capacity, body_type
   - description
   - is_available, is_published, is_featured
   - display_order
   - archived_at
   - created_at, updated_at

4. **vehicle_photos** - Vehicle images
   - id (UUID, PK)
   - vehicle_id (UUID, FK to vehicles)
   - storage_path (text, unique)
   - alt_text
   - display_order
   - is_primary
   - created_at

5. **vehicle_pricing** - Vehicle pricing
   - vehicle_id (UUID, PK part, FK to vehicles)
   - package_code (text, PK part)
   - pricing_status (APPROVED, PENDING, PRICE_ON_REQUEST)
   - amount_inr (numeric)
   - included_km (integer)
   - extra_km_charge_inr (numeric)
   - updated_at

6. **vehicle_pricing_history** - Pricing change history
   - id (bigint, PK, auto-increment)
   - vehicle_id (UUID, FK to vehicles)
   - package_code
   - previous_values (jsonb)
   - new_values (jsonb)
   - changed_by (UUID, FK to auth.users)
   - created_at

7. **pickup_locations** - Pickup locations
   - id (UUID, PK)
   - slug (text, unique)
   - name_en, name_hi, name_mr
   - address, locality, postal_code
   - pickup_instructions
   - is_active
   - archived_at
   - created_at, updated_at

8. **enquiries** - Rental enquiries
   - id (UUID, PK)
   - customer_id (UUID, FK to auth.users)
   - vehicle_id (UUID, FK to vehicles)
   - vehicle_name_snapshot
   - package_code
   - pickup_location_id (UUID, FK to pickup_locations)
   - pickup_location_snapshot
   - pickup_at, return_at
   - customer_name, customer_note
   - status (NEW, CONTACTED, AWAITING_CONFIRMATION, CONFIRMED, COMPLETED, CANCELLED)
   - internal_notes
   - price_snapshot (jsonb)
   - created_at, updated_at

9. **policy_documents** - Legal policies
   - id (UUID, PK)
   - slug
   - locale (en, hi, mr)
   - title, content
   - is_published
   - version
   - updated_at
   - updated_by (UUID, FK to auth.users)

10. **policy_document_versions** - Policy version history
    - id (bigint, PK, auto-increment)
    - document_id (UUID, FK to policy_documents)
    - version
    - title, content
    - is_published
    - changed_by (UUID, FK to auth.users)
    - created_at

11. **admin_activity_logs** - Admin activity audit
    - id (bigint, PK, auto-increment)
    - actor_user_id (UUID, FK to auth.users)
    - action
    - subject_type, subject_id
    - summary (jsonb)
    - request_metadata (jsonb)
    - created_at

12. **homepage_slides** - Homepage slider images
    - id (UUID, PK)
    - storage_path
    - file_name, mime_type, file_size
    - width, height
    - is_active, position
    - created_at, updated_at

13. **coupons** - Discount coupons
    - id (UUID, PK)
    - code (text, unique)
    - discount_percentage (numeric)
    - description
    - start_date, expiry_date
    - status (active, inactive)
    - max_uses
    - is_demo
    - created_at, updated_at

**Legacy Tables (Renamed):**
- `legacy_customer_profiles` - Old customer profiles
- `legacy_admin_activity_logs` - Old activity logs

### 6.2 Database Relationships

```
auth.users (Supabase Auth)
    ├─→ user_roles (1:1)
    │   └─→ role (SUPER_ADMIN, CUSTOMER)
    │
    ├─→ customer_profiles (1:1)
    │   └─→ avatar_path → Supabase Storage
    │
    ├─→ enquiries (1:N, as customer)
    │
    ├─→ vehicle_pricing_history (1:N, as changed_by)
    │
    └─→ policy_document_versions (1:N, as changed_by)

vehicles
    ├─→ vehicle_photos (1:N)
    │   └─→ storage_path → Supabase Storage
    │
    ├─→ vehicle_pricing (1:N)
    │   └─→ vehicle_pricing_history (1:N via trigger)
    │
    └─→ enquiries (1:N, as vehicle)

pickup_locations
    └─→ enquiries (1:N, as pickup_location)

policy_documents
    └─→ policy_document_versions (1:N)
```

### 6.3 Row Level Security (RLS)

**Enabled Tables:** All application tables

**Key Policies:**
- Customers can read/update own profile only
- Published vehicles are public (anon + authenticated)
- Photos for published vehicles are public
- Pricing for published vehicles is public
- Active pickup locations are public
- Published policies are public
- Admin activity logs are append-only (no update/delete)

---

## 7. Security Architecture

### 7.1 Authentication

**Provider:** Supabase Auth

**Methods:**
- Email/password
- Google OAuth

**Session Management:**
- HttpOnly cookies
- SameSite policy
- Secure flag in production
- Automatic token refresh via Supabase SSR

### 7.2 Authorization

**Roles:**
- `SUPER_ADMIN` - Full admin access
- `CUSTOMER` - Regular customer access

**Permissions:**
- 14 granular permissions defined
- Role-based permission mapping
- Server-side enforcement only

### 7.3 Security Controls

**Frontend:**
- Content Security Policy (CSP) - report-only mode
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions-Policy: restrictive
- X-Robots-Tag: noindex on non-production

**Backend:**
- CORS with origin verification
- Same-origin mutation checks
- Rate limiting (IP-based)
- Input validation (Zod)
- SQL injection prevention (parameterized queries)
- File upload validation (magic bytes, size limits)
- Origin verification for mutations

---

## 8. Environment Configuration

### 8.1 Frontend Environment Variables

**Required:**
- `NEXT_PUBLIC_SITE_ENV` - development | preview | production
- `BACKEND_API_URL` - Backend origin

**Production Required:**
- `NEXT_PUBLIC_SITE_URL` - Canonical origin

**Optional:**
- `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY` - Maps API key
- `CSP_MODE` - report-only | enforce
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase project URL
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` - Supabase anon key

### 8.2 Backend Environment Variables

**Required:**
- `DATABASE_URL` - PostgreSQL connection string
- `AUTH_SECRET` - HMAC secret for rate limiting
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anon key
- `SUPABASE_SECRET_KEY` - Supabase service role key
- `FRONTEND_ORIGIN` - Frontend origin for CORS

**Optional:**
- `SUPABASE_STORAGE_BUCKET` - Storage bucket name (default: vehicle-images)
- `DATABASE_POOL_SIZE` - Connection pool size (default: 5)
- `HOST` - Server host (default: 0.0.0.0)
- `PORT` - Server port (default: 4000)
- `TRUST_PROXY` - Trust proxy headers (default: false)

**Provisioning Only:**
- `OWNER_EMAIL` - Owner email for provisioning
- `OWNER_PASSWORD` - Temporary password for recovery

---

## 9. Build & Development Commands

### 9.1 Root Commands

```bash
pnpm dev                  # Start frontend dev server
pnpm dev:frontend         # Start frontend only
pnpm dev:backend          # Start backend only
pnpm build                # Build both frontend and backend
pnpm build:frontend       # Build frontend only
pnpm build:backend        # Build backend only
pnpm start:frontend       # Start frontend production
pnpm start:backend        # Start backend production
pnpm test:frontend        # Run frontend tests
pnpm test:backend         # Run backend tests
pnpm lint:frontend        # Lint frontend
pnpm lint:backend         # Lint backend
pnpm typecheck:frontend   # Typecheck frontend
pnpm typecheck:backend    # Typecheck backend
pnpm format               # Format code with oxfmt
```

### 9.2 Frontend Commands

```bash
pnpm dev                  # Next.js dev server
pnpm build                # Next.js build
pnpm start                # Next.js start
pnpm lint                 # ESLint
pnpm typecheck            # TypeScript check
pnpm test                 # Vitest unit tests
pnpm test:e2e             # Playwright E2E tests
pnpm content:report       # Generate content report
pnpm launch:check         # Launch readiness check
pnpm format               # Format with oxfmt
```

### 9.3 Backend Commands

```bash
pnpm dev                  # Fastify dev server with watch
pnpm build                # TypeScript build
pnpm start                # Start built server
pnpm lint                 # ESLint
pnpm typecheck            # TypeScript check
pnpm test                 # Vitest tests
pnpm db:migrate           # Run database migrations
pnpm auth:provision-owner # Provision owner account
pnpm auth:recover-owner   # Recover owner account
pnpm auth:swap-admin      # Swap admin account
```

---

## 10. Deployment Architecture

### 10.1 Current Deployment

**Frontend:** Vercel (inferred from Vercel Analytics)  
**Backend:** Render (inferred from RENDER env var)  
**Database:** Supabase  
**Storage:** Supabase Storage

### 10.2 Deployment Flow

**Frontend:**
1. Code pushed to Git
2. Vercel builds Next.js application
3. Environment variables configured in Vercel
4. Static assets optimized
5. Edge/Node.js deployment

**Backend:**
1. Code pushed to Git
2. Render builds TypeScript
3. Environment variables configured in Render
4. Node.js server starts
5. Listens on port 10000 (Render default)

**Database:**
- Supabase managed PostgreSQL
- Migrations run manually via `pnpm db:migrate`
- No automatic migration on deploy

---

## Summary

The Zippy Car Rental project demonstrates a well-architected modern web application with:

- **Strong separation of concerns** between frontend and backend
- **Type-safe development** with TypeScript throughout
- **Comprehensive security controls** with proper authentication and authorization
- **Scalable database design** with proper relationships and RLS
- **Good internationalization support** with next-intl
- **Proper SEO infrastructure** with metadata, sitemap, and structured data

The architecture is production-ready with minor improvements needed in:
- Business data confirmation (pending facts)
- CSP enforcement mode
- HSTS configuration
- CI/CD automation
- Analytics integration
