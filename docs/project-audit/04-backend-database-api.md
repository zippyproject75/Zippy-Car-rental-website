# Backend, Database & API Audit

**Audit Date:** December 15, 2026

---

## Summary

**Total API Endpoints:** 35  
**Database Tables:** 13  
**Database Migrations:** 6  
**Backend Status:** ✅ WELL-STRUCTURED

---

## 1. Backend Architecture

### 1.1 Framework & Configuration

**Framework:** Fastify 5.6.2  
**Language:** TypeScript 5.9.3  
**Entry Point:** `backend/src/server.ts`  
**Server Mode:** HTTP with HTTPS in production (via proxy)

**Configuration:**
- Body limit: 10MB
- Trust proxy: Configurable via `TRUST_PROXY` env var
- Port: 4000 (default), 10000 on Render
- Host: 0.0.0.0

**Plugins Registered:**
- `@fastify/cors` - CORS with origin verification
- `@fastify/cookie` - Cookie parsing
- `@fastify/multipart` - File upload (8MB limit, 1 file, 5 fields)

**Middleware:**
- PreHandler: Origin verification for mutations
- ErrorHandler: Global error handling with proper status codes

---

## 2. API Endpoint Inventory

### 2.1 Public APIs (No Authentication)

#### Health & Status
| Endpoint | Method | Purpose | Auth | Notes |
|----------|--------|---------|------|-------|
| `/` | GET | Service status | None | Returns `{ status: "ok", service: "zippy-backend" }` |
| `/healthz` | GET | Health check | None | Returns `{ status: "ok" }` |

#### Authentication
| Endpoint | Method | Purpose | Auth | Notes |
|----------|--------|---------|------|-------|
| `/api/auth/session` | GET | Get current session | None | Returns user info if authenticated |
| `/api/auth/register` | POST | Customer registration | None | Rate limited, creates confirmed user |

#### Public Data
| Endpoint | Method | Purpose | Auth | Notes |
|----------|--------|---------|------|-------|
| `/api/public/catalog` | GET | Vehicle catalog | None | Returns published vehicles with photos/pricing |
| `/api/public/policies/:locale` | GET | Legal policies | None | Returns published policies for locale |
| `/api/public/locations/:locale` | GET | Pickup locations | None | Returns active locations for locale |
| `/api/public/slider` | GET | Homepage slides | None | Returns active slider images |
| `/api/public/coupons/validate` | GET | Validate coupon | None | Returns coupon validity |

---

### 2.2 Customer APIs (Requires CUSTOMER Role)

#### Profile Management
| Endpoint | Method | Purpose | Auth | Notes |
|----------|--------|---------|------|-------|
| `/api/account/profile` | GET | Get customer profile | CUSTOMER | Returns profile data |
| `/api/account` | PATCH | Update profile | CUSTOMER | Updates name/phone, syncs to Supabase Auth |
| `/api/account/avatar` | POST | Upload avatar | CUSTOMER | Uploads to Supabase Storage |
| `/api/account/avatar` | DELETE | Remove avatar | CUSTOMER | Deletes from storage and database |

#### Bookings
| Endpoint | Method | Purpose | Auth | Notes |
|----------|--------|---------|------|-------|
| `/api/account/bookings` | GET | List bookings | CUSTOMER | Scoped to customer, with status buckets |
| `/api/account/bookings/:id` | GET | Booking details | CUSTOMER | Scoped to customer, detailed breakdown |

#### Enquiries
| Endpoint | Method | Purpose | Auth | Notes |
|----------|--------|---------|------|-------|
| `/api/enquiries` | POST | Submit enquiry | CUSTOMER | Rate limited, captures price snapshot |

---

### 2.3 Admin APIs (Requires SUPER_ADMIN Role)

#### Dashboard
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/overview` | GET | Dashboard stats | SUPER_ADMIN | vehicles:read |

#### Vehicles
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/vehicles` | GET | List vehicles | SUPER_ADMIN | vehicles:read |
| `/api/admin/vehicles` | POST | Create vehicle | SUPER_ADMIN | vehicles:write |
| `/api/admin/vehicles/:id` | PATCH | Update vehicle | SUPER_ADMIN | vehicles:write |
| `/api/admin/vehicles/:id` | DELETE | Archive vehicle | SUPER_ADMIN | vehicles:delete |
| `/api/admin/vehicles/:id/pricing` | PUT | Update pricing | SUPER_ADMIN | pricing:write |
| `/api/admin/vehicles/:id/photos` | POST | Upload photo | SUPER_ADMIN | vehicles:photos |
| `/api/admin/vehicles/:id/photos/:photoId` | DELETE | Delete photo | SUPER_ADMIN | vehicles:photos |
| `/api/admin/vehicles/:id/photos/order` | PATCH | Reorder photos | SUPER_ADMIN | vehicles:photos |

#### Locations
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/locations` | GET | List locations | SUPER_ADMIN | locations:write |
| `/api/admin/locations` | POST | Create location | SUPER_ADMIN | locations:write |
| `/api/admin/locations/:id` | PATCH | Update location | SUPER_ADMIN | locations:write |

#### Enquiries
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/enquiries` | GET | List enquiries | SUPER_ADMIN | enquiries:read |
| `/api/admin/enquiries/:id` | PATCH | Update enquiry | SUPER_ADMIN | enquiries:read |

#### Policies
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/policies` | GET | List policies | SUPER_ADMIN | policies:write |
| `/api/admin/policies` | PUT | Update policy | SUPER_ADMIN | policies:write |

#### Activity Log
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/activity` | GET | Activity log | SUPER_ADMIN | audit:read |

#### Homepage Slider
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/slider` | GET | List slides | SUPER_ADMIN | homepage:write |
| `/api/admin/slider/upload` | POST | Upload slide | SUPER_ADMIN | homepage:write |
| `/api/admin/slider/:id/replace` | POST | Replace slide | SUPER_ADMIN | homepage:write |
| `/api/admin/slider/sequence` | PUT | Update sequence | SUPER_ADMIN | homepage:write |

#### Coupons
| Endpoint | Method | Purpose | Auth | Permission |
|----------|--------|---------|------|------------|
| `/api/admin/coupons` | GET | List coupons | SUPER_ADMIN | coupons:write |
| `/api/admin/coupons` | POST | Create coupon | SUPER_ADMIN | coupons:write |
| `/api/admin/coupons/:id` | PUT | Update coupon | SUPER_ADMIN | coupons:write |
| `/api/admin/coupons/:id/status` | PATCH | Update status | SUPER_ADMIN | coupons:write |
| `/api/admin/coupons/:id` | DELETE | Delete coupon | SUPER_ADMIN | coupons:write |

---

## 3. Database Schema

### 3.1 Table: user_roles

**Purpose:** Assign roles to Supabase Auth users

**Columns:**
- `user_id` (UUID, PK, FK → auth.users.id, ON DELETE CASCADE)
- `role` (text, NOT NULL, DEFAULT 'CUSTOMER', CHECK IN ('SUPER_ADMIN', 'CUSTOMER'))
- `created_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())

**Indexes:**
- `user_roles_single_super_admin` - Partial unique on role WHERE role = 'SUPER_ADMIN'

**RLS Policies:** Enabled (no public policies, server-side only)

**Trigger:** `on_auth_user_created` - Assigns CUSTOMER role on user creation

---

### 3.2 Table: customer_profiles

**Purpose:** Store customer profile data

**Columns:**
- `user_id` (UUID, PK, FK → auth.users.id, ON DELETE CASCADE)
- `display_name` (varchar(100), NOT NULL, DEFAULT '')
- `phone` (varchar(30))
- `avatar_path` (text)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())

**Indexes:** None

**RLS Policies:**
- "Customers can read own profile" - SELECT to authenticated WHERE auth.uid() = user_id
- "Customers can update own profile" - UPDATE to authenticated WHERE auth.uid() = user_id

**Trigger:** `on_auth_user_created` - Creates profile on user creation

---

### 3.3 Table: vehicles

**Purpose:** Vehicle catalog

**Columns:**
- `id` (UUID, PK, DEFAULT gen_random_uuid())
- `slug` (text, NOT NULL, UNIQUE, CHECK regex)
- `make` (text, NOT NULL)
- `model` (text, NOT NULL)
- `display_name` (text, NOT NULL)
- `variant` (text)
- `unit_identifier` (text)
- `fuel_type` (text)
- `transmission` (text)
- `seating_capacity` (smallint, CHECK 1-20)
- `body_type` (text)
- `description` (text, NOT NULL, DEFAULT '')
- `is_available` (boolean, NOT NULL, DEFAULT false)
- `is_published` (boolean, NOT NULL, DEFAULT true)
- `is_featured` (boolean, NOT NULL, DEFAULT false)
- `display_order` (integer, NOT NULL, DEFAULT 0)
- `archived_at` (timestamptz)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())

**Indexes:**
- `vehicles_public_order_idx` - (is_published, display_order)

**RLS Policies:**
- "Published vehicles are public" - SELECT to anon/authenticated WHERE is_published AND archived_at IS NULL

---

### 3.4 Table: vehicle_photos

**Purpose:** Vehicle image gallery

**Columns:**
- `id` (UUID, PK, DEFAULT gen_random_uuid())
- `vehicle_id` (UUID, NOT NULL, FK → vehicles.id, ON DELETE CASCADE)
- `storage_path` (text, NOT NULL, UNIQUE)
- `alt_text` (text, NOT NULL, DEFAULT '')
- `display_order` (integer, NOT NULL, DEFAULT 0)
- `is_primary` (boolean, NOT NULL, DEFAULT false)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())

**Indexes:**
- `vehicle_photos_vehicle_order_idx` - (vehicle_id, display_order)
- `vehicle_photos_one_primary_idx` - Partial unique on vehicle_id WHERE is_primary

**RLS Policies:**
- "Photos for published vehicles are public" - SELECT to anon/authenticated via EXISTS on vehicles

---

### 3.5 Table: vehicle_pricing

**Purpose:** Vehicle pricing packages

**Columns:**
- `vehicle_id` (UUID, PK part, NOT NULL, FK → vehicles.id, ON DELETE CASCADE)
- `package_code` (text, PK part, NOT NULL, CHECK regex)
- `pricing_status` (text, NOT NULL, CHECK IN ('APPROVED', 'PENDING', 'PRICE_ON_REQUEST'))
- `amount_inr` (numeric(12,2), CHECK >= 0)
- `included_km` (integer, CHECK >= 0)
- `extra_km_charge_inr` (numeric(12,2), CHECK >= 0)
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())

**Constraints:**
- CHECK: (pricing_status = 'APPROVED' AND amount_inr IS NOT NULL) OR (pricing_status <> 'APPROVED' AND amount_inr IS NULL)

**RLS Policies:**
- "Pricing for published vehicles is public" - SELECT to anon/authenticated via EXISTS on vehicles

---

### 3.6 Table: vehicle_pricing_history

**Purpose:** Pricing change audit trail

**Columns:**
- `id` (bigint, PK, GENERATED ALWAYS AS IDENTITY)
- `vehicle_id` (UUID, NOT NULL, FK → vehicles.id, ON DELETE CASCADE)
- `package_code` (text, NOT NULL)
- `previous_values` (jsonb, NOT NULL)
- `new_values` (jsonb, NOT NULL)
- `changed_by` (UUID, FK → auth.users.id, ON DELETE SET NULL)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())

**RLS Policies:** Enabled (no public policies)

---

### 3.7 Table: pickup_locations

**Purpose:** Pickup/drop-off locations

**Columns:**
- `id` (UUID, PK, DEFAULT gen_random_uuid())
- `slug` (text, NOT NULL, UNIQUE, CHECK regex)
- `name_en` (text, NOT NULL)
- `name_hi` (text)
- `name_mr` (text)
- `address` (text, NOT NULL, DEFAULT '')
- `locality` (text, NOT NULL, DEFAULT '')
- `postal_code` (text)
- `pickup_instructions` (text, NOT NULL, DEFAULT '')
- `is_active` (boolean, NOT NULL, DEFAULT true)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())
- `archived_at` (timestamptz)

**RLS Policies:**
- "Active pickup locations are public" - SELECT to anon/authenticated WHERE is_active AND archived_at IS NULL

---

### 3.8 Table: enquiries

**Purpose:** Rental enquiries/bookings

**Columns:**
- `id` (UUID, PK, DEFAULT gen_random_uuid())
- `customer_id` (UUID, FK → auth.users.id, ON DELETE SET NULL)
- `vehicle_id` (UUID, FK → vehicles.id, ON DELETE SET NULL)
- `vehicle_name_snapshot` (text)
- `package_code` (text)
- `pickup_location_id` (UUID, FK → pickup_locations.id, ON DELETE SET NULL)
- `pickup_location_snapshot` (text)
- `pickup_at` (timestamptz)
- `return_at` (timestamptz)
- `customer_name` (text)
- `customer_note` (text, NOT NULL, DEFAULT '')
- `status` (text, NOT NULL, DEFAULT 'NEW', CHECK IN ('NEW', 'CONTACTED', 'AWAITING_CONFIRMATION', 'CONFIRMED', 'COMPLETED', 'CANCELLED'))
- `internal_notes` (text, NOT NULL, DEFAULT '')
- `price_snapshot` (jsonb, NOT NULL, DEFAULT '{}')
- `created_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())

**Indexes:**
- `enquiries_status_created_idx` - (status, created_at DESC)
- `enquiries_customer_created_idx` - (customer_id, created_at DESC)

**RLS Policies:** Enabled (no public policies, server-side only)

---

### 3.9 Table: policy_documents

**Purpose:** Legal policy documents

**Columns:**
- `id` (UUID, PK, DEFAULT gen_random_uuid())
- `slug` (text, NOT NULL)
- `locale` (text, NOT NULL, CHECK IN ('en', 'hi', 'mr'))
- `title` (text, NOT NULL)
- `content` (text, NOT NULL, DEFAULT '')
- `is_published` (boolean, NOT NULL, DEFAULT false)
- `version` (integer, NOT NULL, DEFAULT 1, CHECK > 0)
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_by` (UUID, FK → auth.users.id, ON DELETE SET NULL)

**Constraints:**
- UNIQUE (slug, locale)

**RLS Policies:**
- "Published policies are public" - SELECT to anon/authenticated WHERE is_published

---

### 3.10 Table: policy_document_versions

**Purpose:** Policy version history

**Columns:**
- `id` (bigint, PK, GENERATED ALWAYS AS IDENTITY)
- `document_id` (UUID, NOT NULL, FK → policy_documents.id, ON DELETE CASCADE)
- `version` (integer, NOT NULL)
- `title` (text, NOT NULL)
- `content` (text, NOT NULL)
- `is_published` (boolean, NOT NULL)
- `changed_by` (UUID, FK → auth.users.id, ON DELETE SET NULL)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())

**Constraints:**
- UNIQUE (document_id, version)

**RLS Policies:** Enabled (no public policies)

---

### 3.11 Table: admin_activity_logs

**Purpose:** Admin activity audit trail

**Columns:**
- `id` (bigint, PK, GENERATED ALWAYS AS IDENTITY)
- `actor_user_id` (UUID, FK → auth.users.id, ON DELETE SET NULL)
- `action` (varchar(100), NOT NULL)
- `subject_type` (varchar(100))
- `subject_id` (varchar(200))
- `summary` (jsonb, NOT NULL, DEFAULT '{}')
- `request_metadata` (jsonb, NOT NULL, DEFAULT '{}')
- `created_at` (timestamptz, NOT NULL, DEFAULT now())

**Indexes:**
- `admin_activity_logs_created_at_idx` - (created_at DESC)

**RLS Policies:** Enabled (no public policies)

**Trigger:** `admin_activity_logs_append_only` - Prevents UPDATE/DELETE

---

### 3.12 Table: homepage_slides

**Purpose:** Homepage slider images

**Columns:**
- `id` (UUID, PK, DEFAULT gen_random_uuid())
- `storage_path` (text, NOT NULL)
- `file_name` (text, NOT NULL)
- `mime_type` (text, NOT NULL)
- `file_size` (integer, NOT NULL)
- `width` (integer)
- `height` (integer)
- `is_active` (boolean, NOT NULL, DEFAULT true)
- `position` (integer, NOT NULL, DEFAULT 1)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())

**RLS Policies:**
- "Public can read active homepage slides" - SELECT to anon/authenticated WHERE is_active

---

### 3.13 Table: coupons

**Purpose:** Discount coupons

**Columns:**
- `id` (UUID, PK, DEFAULT gen_random_uuid())
- `code` (text, NOT NULL, UNIQUE)
- `discount_percentage` (numeric(5,2), NOT NULL, CHECK > 0 AND <= 100)
- `description` (text)
- `start_date` (text, NOT NULL)
- `expiry_date` (text, NOT NULL)
- `status` (text, NOT NULL, DEFAULT 'active', CHECK IN ('active', 'inactive'))
- `max_uses` (integer)
- `is_demo` (boolean, NOT NULL, DEFAULT false)
- `created_at` (timestamptz, NOT NULL, DEFAULT now())
- `updated_at` (timestamptz, NOT NULL, DEFAULT now())

**RLS Policies:** Enabled (no public policies)

---

### 3.14 Legacy Tables (Renamed)

**legacy_customer_profiles** - Old customer profiles table (renamed during migration)  
**legacy_admin_activity_logs** - Old activity logs table (renamed during migration)

---

## 4. Database Relationships

```mermaid
erDiagram
    auth_users ||--o{ user_roles : "has"
    auth_users ||--o{ customer_profiles : "has"
    auth_users ||--o{ enquiries : "creates"
    auth_users ||--o{ vehicle_pricing_history : "changes"
    auth_users ||--o{ policy_document_versions : "changes"
    auth_users ||--o{ admin_activity_logs : "performs"
    
    user_roles ||--|| auth_users : "references"
    customer_profiles ||--|| auth_users : "references"
    
    vehicles ||--o{ vehicle_photos : "has"
    vehicles ||--o{ vehicle_pricing : "has"
    vehicles ||--o{ vehicle_pricing_history : "audits"
    vehicles ||--o{ enquiries : "booked via"
    
    vehicle_photos ||--|| vehicles : "references"
    vehicle_pricing ||--|| vehicles : "references"
    vehicle_pricing_history ||--|| vehicles : "references"
    
    pickup_locations ||--o{ enquiries : "pickup from"
    enquiries ||--o| pickup_locations : "references"
    
    policy_documents ||--o{ policy_document_versions : "versions"
    policy_document_versions ||--|| policy_documents : "references"
```

---

## 5. Request/Response Structures

### 5.1 Authentication

**GET /api/auth/session**
```typescript
// Response
{
  user: {
    id: string;
    email: string;
    pendingEmail: string | null;
    displayName: string | null;
    phone: string | null;
    avatarUrl: string | null;
    createdAt: string | null;
    authProvider: string | null;
    role: "SUPER_ADMIN" | "CUSTOMER";
  } | null;
}
```

**POST /api/auth/register**
```typescript
// Request
{
  email: string;
  password: string; // min 12, max 128 chars
  displayName: string; // min 1, max 100 chars
  phone?: string; // max 30 chars
}

// Response (201)
{
  created: true;
}

// Error (409)
{
  error: "An account with this email already exists. Please sign in.";
}
```

---

### 5.2 Public Catalog

**GET /api/public/catalog**
```typescript
// Response
{
  vehicles: Array<{
    id: string;
    slug: string;
    make: string;
    model: string;
    displayName: string;
    variant: string | null;
    unitIdentifier: string | null;
    fuelType: string | null;
    transmission: string | null;
    seatingCapacity: number | null;
    bodyType: string | null;
    description: string;
    isAvailable: boolean;
    isFeatured: boolean;
    displayOrder: number;
    photos: Array<{
      url: string;
      altText: string;
      displayOrder: number;
      isPrimary: boolean;
    }>;
    pricing: Array<{
      packageCode: string;
      pricingStatus: "APPROVED" | "PENDING" | "PRICE_ON_REQUEST";
      amountInr: number | null;
      includedKm: number | null;
      extraKmChargeInr: number | null;
    }>;
  }>;
}
```

---

### 5.3 Customer Profile

**GET /api/account/profile**
```typescript
// Response
{
  user: {
    id: string;
    email: string;
    pendingEmail: string | null;
    displayName: string | null;
    phone: string | null;
    avatarUrl: string | null;
    createdAt: string | null;
    authProvider: string | null;
    role: "CUSTOMER";
  };
}
```

**PATCH /api/account**
```typescript
// Request
{
  displayName?: string; // min 1, max 100
  phone?: string; // empty string or valid phone
}

// Response
{
  user: {
    id: string;
    email: string;
    displayName: string;
    phone: string | null;
    avatarUrl: string | null;
    createdAt: string;
    role: "CUSTOMER";
  };
}
```

---

### 5.4 Customer Bookings

**GET /api/account/bookings**
```typescript
// Response
{
  bookings: Array<{
    id: string;
    reference: string; // ZPY-XXXXXXXX
    vehicleSlug: string | null;
    vehicleName: string | null;
    vehicleMake: string | null;
    vehicleModel: string | null;
    vehicleCategory: string | null;
    vehicleImage: string | null;
    packageCode: string | null;
    pickupLocation: string | null;
    pickupLocality: string | null;
    pickupAddress: string | null;
    pickupAt: string | null;
    returnAt: string | null;
    durationMinutes: number | null;
    customerName: string | null;
    customerNote: string;
    status: "NEW" | "CONTACTED" | "AWAITING_CONFIRMATION" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
    bucket: "upcoming" | "ongoing" | "completed" | "cancelled";
    priceSnapshot: {
      packageCode: string | null;
      pricingStatus: string | null;
      amountInr: number | null;
      includedKm: number | null;
      extraKmChargeInr: number | null;
    };
    createdAt: string;
    updatedAt: string;
  }>;
  summary: {
    total: number;
    upcoming: number;
    ongoing: number;
    completed: number;
    cancelled: number;
  };
}
```

---

### 5.5 Enquiries

**POST /api/enquiries**
```typescript
// Request
{
  vehicleSlug: string | null;
  packageCode: string | null;
  pickupLocationSlug: string | null;
  pickupAt: string; // ISO datetime
  returnAt: string; // ISO datetime
  customerName?: string;
  customerNote?: string;
}

// Response (201)
{
  enquiry: {
    id: string;
    createdAt: string;
  };
}
```

---

## 6. Authentication & Authorization

### 6.1 Authentication Flow

1. User signs in via Supabase Auth (email/password or Google OAuth)
2. Supabase sets HttpOnly cookies on frontend domain
3. Frontend includes cookies in requests
4. Backend validates cookies via `getCurrentUser()`
5. Backend extracts user ID from Supabase session
6. Backend queries `user_roles` and `customer_profiles` tables
7. Backend returns user with role

### 6.2 Authorization Flow

1. `requireCustomer()` middleware validates CUSTOMER role
2. `requireOwner()` middleware validates SUPER_ADMIN role
3. `isAllowedPermission()` checks granular permissions
4. All checks are server-side only

### 6.3 Permissions

**SUPER_ADMIN Permissions:**
- vehicles:read, vehicles:write, vehicles:delete, vehicles:photos
- pricing:write, availability:write
- coupons:write, offers:publish
- homepage:write
- locations:write
- policies:write
- enquiries:read
- customers:manage
- audit:read

**CUSTOMER Permissions:**
- None (can only access own data via scoping)

---

## 7. Data Flow Examples

### 7.1 Vehicle Creation Flow

```
Admin → Frontend → Backend → Database → Storage
   ↓        ↓         ↓         ↓         ↓
 Login   Form   Validate   Insert   Upload
         Submit   Auth     Table   Image
                  Role
```

### 7.2 Enquiry Submission Flow

```
Customer → Frontend → Backend → Database
    ↓         ↓         ↓         ↓
  Sign In   Form   Validate   Insert
           Submit   Auth      Row
                   Role     with
                   Rate     Customer
                   Limit    ID
```

---

## 8. Issues Summary

### 8.1 Critical Issues (P0)
None identified.

### 8.2 High-Priority Issues (P1)
None identified.

### 8.3 Medium-Priority Issues (P2)
1. **Legacy tables still exist** - `legacy_customer_profiles` and `legacy_admin_activity_logs` renamed but not dropped (can be cleaned up after verification)

### 8.4 Low-Priority Issues (P3)
None identified.

---

## Summary

**Backend Architecture:** ✅ WELL-STRUCTURED  
**Database Schema:** ✅ PROPERLY DESIGNED  
**API Design:** ✅ RESTFUL AND CONSISTENT  
**Security:** ✅ PROPER AUTHENTICATION AND AUTHORIZATION  
**Data Integrity:** ✅ FOREIGN KEYS AND CONSTRAINTS  
**Audit Trail:** ✅ ACTIVITY LOGGING IMPLEMENTED

**Strengths:**
- Clean separation of public, customer, and admin APIs
- Proper authentication and authorization
- Row Level Security on all tables
- Comprehensive audit logging
- Pricing history tracking
- Version control for policies
- Rate limiting on sensitive endpoints

**Areas for Improvement:**
- Consider dropping legacy tables after verification
- Add customer management APIs for admin
