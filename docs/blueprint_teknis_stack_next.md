# Blueprint Teknis Pengembangan
## Stack: Next.js + Prisma + MySQL + Tailwind CSS

Dokumen ini adalah **penyesuaian teknis lanjutan** dari Blueprint Pengembangan untuk implementasi konkret menggunakan stack:
- **Next.js (App Router)**
- **Prisma ORM**
- **MySQL**
- **Tailwind CSS**

Ditujukan sebagai **single source of truth** bagi developer.

---

## 1. Arsitektur Aplikasi (Next.js App Router)

```
/app
 ├─ (auth)
 │   ├─ login/page.tsx
 │   ├─ register/page.tsx
 │   └─ layout.tsx
 │
 ├─ (courier)
 │   ├─ dashboard/page.tsx
 │   ├─ jobs/page.tsx
 │   ├─ jobs/[id]/page.tsx
 │   └─ layout.tsx
 │
 ├─ (admin)
 │   ├─ dashboard/page.tsx
 │   ├─ deliveries/page.tsx
 │   ├─ deliveries/create/page.tsx
 │   └─ deliveries/[id]/page.tsx
 │
 ├─ (super-admin)
 │   ├─ dashboard/page.tsx
 │   ├─ users/page.tsx
 │   ├─ audit/page.tsx
 │   └─ layout.tsx
 │
 ├─ api
 │   ├─ auth
 │   ├─ deliveries
 │   ├─ courier
 │   └─ users
 │
 └─ layout.tsx
```

---

## 2. Prisma Schema Blueprint

```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  role      Role
  status    UserStatus @default(ACTIVE)
  courier   Courier?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

model Courier {
  id          Int    @id @default(autoincrement())
  userId      Int    @unique
  phone       String
  vehicleType String
  isVerified  Boolean @default(false)
  user        User   @relation(fields: [userId], references: [id])
}

model Delivery {
  id          Int    @id @default(autoincrement())
  trackingCode String @unique
  senderName  String
  receiverName String
  receiverPhone String
  destinationAddress String
  itemType    String
  weight      Float
  status      DeliveryStatus @default(MENUNGGU)
  courierId   Int?
  courier     Courier? @relation(fields: [courierId], references: [id])
  createdAt   DateTime @default(now())
}

model DeliveryLog {
  id         Int @id @default(autoincrement())
  deliveryId Int
  status     DeliveryStatus
  note       String?
  createdBy  Int
  createdAt  DateTime @default(now())
}

model ProofOfDelivery {
  id         Int @id @default(autoincrement())
  deliveryId Int
  imageUrl   String
  createdAt  DateTime @default(now())
}

enum Role {
  COURIER
  ADMIN
  SUPER_ADMIN
}

enum DeliveryStatus {
  MENUNGGU
  DITUGASKAN
  DITERIMA
  DALAM_PERJALANAN
  TERKIRIM
  GAGAL
}

enum UserStatus {
  ACTIVE
  SUSPENDED
}
```

---

## 3. Auth & RBAC Implementation

### 3.1 Auth Strategy
- NextAuth (Credentials Provider)
- JWT session
- Middleware role guard

### 3.2 Middleware RBAC

```
/middleware.ts
```

- Redirect unauthorized role
- Protect route group (admin, courier, super-admin)

---

## 4. API Route Blueprint (App Router)

### Auth
- POST /api/auth/login
- POST /api/auth/register

### Deliveries (Admin)
- POST /api/deliveries
- GET /api/deliveries
- GET /api/deliveries/[id]
- POST /api/deliveries/[id]/assign

### Courier
- GET /api/courier/jobs
- POST /api/courier/jobs/[id]/accept
- POST /api/courier/jobs/[id]/status
- POST /api/courier/jobs/[id]/proof

### Super Admin
- GET /api/users
- POST /api/users
- PUT /api/users/[id]

---

## 5. UI / Tailwind Blueprint

### Layout Rules
- Sidebar fixed
- Header fixed
- Content scroll-y

### Status Badge
- MENUNGGU: gray
- DITUGASKAN: blue
- DALAM_PERJALANAN: yellow
- TERKIRIM: green
- GAGAL: red

---

## 6. State Management

- Server Actions (mutasi)
- useSWR / TanStack Query (fetching)

---

## 7. File Upload (Proof of Delivery)

- API route upload
- Validation: size, mime
- Storage: S3-compatible

---

## 8. Logging & Audit

- Prisma middleware for audit log
- Log setiap perubahan status delivery

---

## 9. Environment Variables

```
DATABASE_URL=
NEXTAUTH_SECRET=
S3_ENDPOINT=
S3_ACCESS_KEY=
S3_SECRET_KEY=
```

---

## 10. Development Rules

- Gunakan Server Component default
- Client Component hanya untuk interaksi
- Tidak ada hardcode role
- Semua enum via Prisma

---

## 11. Milestone Implementasi (Stack-Spesifik)

### Sprint 1
- Setup Next.js + Prisma
- Auth & middleware

### Sprint 2
- Delivery CRUD
- Courier job flow

### Sprint 3
- Proof upload
- Audit & reporting

---

## 12. Definition of Ready (DoR)

- Schema Prisma final
- Env siap
- UI layout disepakati

---

## 13. Catatan Penting

Dokumen ini **harus dibaca sebelum coding**. Perubahan stack atau pola harus disetujui lead developer.

---

## 14. Status Implementasi (Update: 24 Februari 2026)

### ✅ Completed
- **Next.js 15 App Router** - Semua struktur folder sesuai blueprint
- **Prisma Schema** - Implemented dengan MySQL/SQLite
- **Auth & RBAC Middleware** - NextAuth.js dengan role-based routing
- **API Routes** - Semua endpoint telah diimplementasikan:
  - `/api/auth/*` - Login, register
  - `/api/deliveries/*` - CRUD, assign courier
  - `/api/courier/jobs/*` - Job management untuk kurir
  - `/api/users/*` - User management (Super Admin)
  - `/api/audit/*` - Audit logs (Super Admin)
- **UI Pages** - Semua halaman sesuai blueprint:
  - Courier: Dashboard, Jobs, Job Detail, History
  - Admin: Dashboard, Deliveries, Create Delivery, Detail
  - Super Admin: Dashboard, Users, Audit
- **File Upload** - Local storage dengan validasi (5MB max)
- **Audit Logging** - Otomatis untuk semua aksi penting

### 🔧 Implementation Notes
- Database: Menggunakan Prisma dengan MySQL/SQLite
- Session: JWT dengan timeout 30 hari
- File Storage: `/uploads/proofs/` (bisa di-upgrade ke S3)
- Status Badge: Warna konsisten sesuai blueprint

### 📄 Dokumen Terkait
- `IMPLEMENTASI_SELESAI.md` - Detail lengkap implementasi
- `erd_detail_indexing_web_app_counter_pengantar_barang.md` - Schema database

### 🚧 Opsional (Future Enhancement)
- Export PDF/Excel untuk laporan
- Email/WhatsApp notifications
- GPS tracking real-time

