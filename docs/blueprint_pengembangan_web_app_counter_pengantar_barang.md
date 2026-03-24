# Blueprint Pengembangan Web App Counter Pengantar Barang

Dokumen blueprint ini adalah turunan teknis dari PRD dan ditujukan langsung untuk **developer (frontend, backend, dan fullstack)** sebagai panduan implementasi sistem secara bertahap, konsisten, dan terukur.

---

## 1. Prinsip Pengembangan

- **Role-Based Access Control (RBAC)** wajib di seluruh layer (API & UI)
- **Separation of Concern**: Frontend, Backend, dan Database terpisah jelas
- **Scalable by Design**: siap untuk penambahan fitur (tracking GPS, payment, mobile)
- **Auditability**: semua perubahan penting tercatat

---

## 2. Arsitektur Sistem

### 2.1 High-Level Architecture

```
[ Client (Web) ]
        |
        v
[ API Gateway / Backend ]
        |
        v
[ Database MySQL ]
        |
        v
[ Object Storage (Bukti Foto) ]
```

### 2.2 Stack Rekomendasi

- **Frontend**: Next.js / React
- **Backend**: Node.js (Express/Nest) atau Laravel
- **Database**: MySQL
- **ORM**: Prisma / Eloquent
- **Auth**: JWT (Access + Refresh Token)
- **Storage**: S3-compatible

---

## 3. Struktur Role & Permission

### 3.1 Role

| Role | Kode | Deskripsi |
|----|----|----|
| Kurir | COURIER | Menerima & menyelesaikan pengantaran |
| Admin | ADMIN | Operasional pengiriman |
| Super Admin | SUPER_ADMIN | Akses penuh sistem |

### 3.2 Permission Matrix (Contoh)

| Fitur | Kurir | Admin | Super Admin |
|-----|------|-------|------------|
| Login | ✅ | ✅ | ✅ |
| Register | ✅ | ❌ | ❌ |
| Buat Pengiriman | ❌ | ✅ | ✅ |
| Assign Kurir | ❌ | ✅ | ✅ |
| Update Status | ✅ | ❌ | ❌ |
| Kelola User | ❌ | ❌ | ✅ |
| Audit Log | ❌ | ❌ | ✅ |

---

## 4. Struktur Database (Blueprint Detail)

### 4.1 users
- id (PK)
- name
- email
- password
- role_id
- status (active, suspended)
- created_at
- updated_at

### 4.2 couriers
- id
- user_id (FK users)
- phone
- vehicle_type
- is_verified

### 4.3 deliveries
- id
- tracking_code
- sender_name
- receiver_name
- receiver_phone
- destination_address
- item_type
- weight
- courier_id
- status
- estimated_delivery_at
- created_at

### 4.4 delivery_logs
- id
- delivery_id
- status
- note
- created_by
- created_at

### 4.5 proof_of_delivery
- id
- delivery_id
- image_url
- uploaded_at

### 4.6 audit_logs
- id
- user_id
- action
- entity
- entity_id
- created_at

---

## 5. API Blueprint

### 5.1 Auth

- POST /auth/login
- POST /auth/register (kurir)
- POST /auth/refresh
- POST /auth/logout

### 5.2 Delivery (Admin)

- POST /deliveries
- PUT /deliveries/{id}
- GET /deliveries
- GET /deliveries/{id}
- POST /deliveries/{id}/assign-courier

### 5.3 Delivery (Courier)

- GET /courier/jobs
- POST /courier/jobs/{id}/accept
- POST /courier/jobs/{id}/status
- POST /courier/jobs/{id}/proof

### 5.4 User Management (Super Admin)

- GET /users
- POST /users
- PUT /users/{id}
- DELETE /users/{id}

---

## 6. Frontend Blueprint

### 6.1 Struktur Halaman

#### Public
- Login
- Register Kurir

#### Kurir
- Dashboard Kurir
- Daftar Job
- Detail Job
- Upload Bukti
- Riwayat Job

#### Admin
- Dashboard Admin
- Buat Pengiriman
- Daftar Pengiriman
- Detail Pengiriman

#### Super Admin
- Dashboard Sistem
- Manajemen User
- Audit Log
- Konfigurasi

### 6.2 UI Rules
- Header & sidebar fixed
- Content area scrollable
- Table pagination & search
- Status badge warna konsisten

---

## 7. State & Status Flow

### 7.1 Delivery Status Flow

```
MENUNGGU → DITUGASKAN → DITERIMA → DALAM_PERJALANAN → TERKIRIM
                                      ↘ GAGAL
```

Status hanya bisa maju (immutable backward).

---

## 8. Security Blueprint

- Password hashing (bcrypt)
- Middleware RBAC
- Token expiration
- Rate limiting
- File upload validation

---

## 9. Logging & Monitoring

- Semua perubahan status delivery masuk delivery_logs
- Semua aksi admin & super admin masuk audit_logs
- Error logging (server-side)

---

## 10. Testing Strategy

- Unit Test: Service & Helper
- Integration Test: API
- E2E Test: Flow Admin → Kurir → Selesai

---

## 11. Deployment Blueprint

### Environment
- Development
- Staging
- Production

### CI/CD
- Lint & test
- Build
- Migrate database
- Deploy

---

## 12. Milestone Implementasi

### Sprint 1
- Auth & RBAC
- CRUD Delivery

### Sprint 2
- Kurir Job Flow
- Status & Proof Upload

### Sprint 3
- Reporting & Audit
- Hardening security

---

## 13. Definition of Done (DoD)

- Feature berjalan sesuai role
- Validasi & error handling lengkap
- Logging aktif
- Tested minimal happy path

---

## 14. Catatan Developer

Blueprint ini **wajib dijadikan referensi utama** sebelum menulis kode. Setiap deviasi dari blueprint harus melalui diskusi tim.

---

## 15. Status Implementasi (Update: 24 Februari 2026)

### ✅ Implemented
- Semua API endpoints telah diimplementasikan
- Semua halaman UI telah dibuat (Courier, Admin, Super Admin)
- Database schema dengan Prisma ORM
- Authentication & Authorization (NextAuth.js + RBAC)
- File upload untuk bukti pengantaran
- Audit logging otomatis

### 📄 Dokumen Terkait
- Lihat `IMPLEMENTASI_SELESAI.md` untuk detail lengkap implementasi
- Lihat `blueprint_teknis_stack_next.md` untuk detail teknis stack

### 🚧 Opsional (Belum Implementasi)
- Export laporan (PDF/Excel)
- Notifikasi email/WhatsApp
- GPS tracking real-time

