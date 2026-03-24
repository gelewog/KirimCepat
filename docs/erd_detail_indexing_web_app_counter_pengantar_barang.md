# ERD Detail & Indexing – Web App Counter Pengantar Barang

Dokumen ini menurunkan **Blueprint Pengembangan** ke level **Entity Relationship Diagram (ERD) detail** lengkap dengan **relasi, constraint, dan strategi indexing**. Dokumen ini ditujukan untuk **backend engineer, DBA, dan fullstack developer**.

---

## 1. Prinsip Desain Database

- **Relational-first design** (MySQL)
- **Foreign key enforced** untuk integritas data
- **Soft delete (opsional)** pada entitas kritikal
- **Index untuk query paling sering dipakai** (dashboard, filter, laporan)
- **Auditability**: histori status & aktivitas tidak boleh hilang

---

## 2. Diagram Relasi Tingkat Tinggi (Naratif)

```
users ────┐
          ├── couriers ─── deliveries ─── delivery_logs
roles ────┘                         │
                                    └── proof_of_delivery

users ─── audit_logs
```

---

## 3. Tabel & Atribut Detail

### 3.1 roles

| Kolom | Tipe | Keterangan |
|------|-----|-----------|
| id | BIGINT PK | ID role |
| code | VARCHAR(50) UNIQUE | SUPER_ADMIN, ADMIN, COURIER |
| name | VARCHAR(100) | Nama role |
| created_at | TIMESTAMP | |

**Index**
- UNIQUE INDEX `roles_code_unique` (code)

---

### 3.2 users

| Kolom | Tipe | Keterangan |
|-----|-----|-----------|
| id | BIGINT PK |
| name | VARCHAR(150) |
| email | VARCHAR(150) UNIQUE |
| password | VARCHAR(255) |
| role_id | BIGINT FK → roles.id |
| status | ENUM('active','suspended') |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

**Relasi**
- users.role_id → roles.id (Many-to-One)

**Index**
- UNIQUE INDEX `users_email_unique` (email)
- INDEX `users_role_id_idx` (role_id)
- INDEX `users_status_idx` (status)

---

### 3.3 couriers

| Kolom | Tipe | Keterangan |
|-----|-----|-----------|
| id | BIGINT PK |
| user_id | BIGINT FK → users.id |
| phone | VARCHAR(30) |
| vehicle_type | ENUM('motor','mobil','pickup') |
| is_verified | BOOLEAN |
| created_at | TIMESTAMP |

**Relasi**
- couriers.user_id → users.id (One-to-One)

**Index**
- UNIQUE INDEX `couriers_user_id_unique` (user_id)
- INDEX `couriers_verified_idx` (is_verified)

---

### 3.4 deliveries

| Kolom | Tipe | Keterangan |
|-----|-----|-----------|
| id | BIGINT PK |
| tracking_code | VARCHAR(50) UNIQUE |
| sender_name | VARCHAR(150) |
| receiver_name | VARCHAR(150) |
| receiver_phone | VARCHAR(30) |
| destination_address | TEXT |
| item_type | VARCHAR(100) |
| weight | DECIMAL(8,2) |
| courier_id | BIGINT FK → couriers.id |
| status | ENUM('MENUNGGU','DITUGASKAN','DITERIMA','DALAM_PERJALANAN','TERKIRIM','GAGAL') |
| estimated_delivery_at | DATETIME |
| created_at | TIMESTAMP |

**Relasi**
- deliveries.courier_id → couriers.id (Many-to-One)

**Index (KRITIKAL)**
- UNIQUE INDEX `deliveries_tracking_unique` (tracking_code)
- INDEX `deliveries_status_idx` (status)
- INDEX `deliveries_courier_status_idx` (courier_id, status)
- INDEX `deliveries_created_at_idx` (created_at)

---

### 3.5 delivery_logs

| Kolom | Tipe | Keterangan |
|-----|-----|-----------|
| id | BIGINT PK |
| delivery_id | BIGINT FK → deliveries.id |
| status | ENUM sama dengan deliveries.status |
| note | TEXT |
| created_by | BIGINT FK → users.id |
| created_at | TIMESTAMP |

**Relasi**
- delivery_logs.delivery_id → deliveries.id (Many-to-One)
- delivery_logs.created_by → users.id

**Index**
- INDEX `delivery_logs_delivery_idx` (delivery_id)
- INDEX `delivery_logs_status_idx` (status)
- INDEX `delivery_logs_created_at_idx` (created_at)

---

### 3.6 proof_of_delivery

| Kolom | Tipe | Keterangan |
|-----|-----|-----------|
| id | BIGINT PK |
| delivery_id | BIGINT FK → deliveries.id |
| image_url | TEXT |
| uploaded_at | TIMESTAMP |

**Relasi**
- proof_of_delivery.delivery_id → deliveries.id (One-to-One)

**Index**
- UNIQUE INDEX `pod_delivery_unique` (delivery_id)

---

### 3.7 audit_logs

| Kolom | Tipe | Keterangan |
|-----|-----|-----------|
| id | BIGINT PK |
| user_id | BIGINT FK → users.id |
| action | VARCHAR(100) |
| entity | VARCHAR(100) |
| entity_id | BIGINT |
| created_at | TIMESTAMP |

**Relasi**
- audit_logs.user_id → users.id

**Index**
- INDEX `audit_user_idx` (user_id)
- INDEX `audit_entity_idx` (entity, entity_id)
- INDEX `audit_created_at_idx` (created_at)

---

## 4. Constraint & Aturan Data Penting

- 1 **user** hanya boleh memiliki 1 **courier profile**
- 1 **delivery** hanya boleh punya 1 **proof_of_delivery**
- Status delivery **tidak boleh mundur** (enforced di service layer)
- Penghapusan delivery **tidak menghapus delivery_logs**

---

## 5. Query Pattern & Index Justification

### Dashboard Admin
- Filter by status, date range → `deliveries_status_idx`, `deliveries_created_at_idx`

### Dashboard Kurir
- WHERE courier_id = ? AND status IN (...) → `deliveries_courier_status_idx`

### Tracking Code Search
- WHERE tracking_code = ? → `deliveries_tracking_unique`

### Audit View
- WHERE entity = 'delivery' ORDER BY created_at DESC → `audit_entity_idx`

---

## 6. Rekomendasi Tambahan (Advanced)

- Tambahkan **composite index** sesuai query real
- Gunakan **BIGINT UNSIGNED** untuk PK
- Gunakan **UTC timestamp**
- Pertimbangkan **partitioning** pada audit_logs & delivery_logs jika data besar

---

## 7. Status Dokumen

Dokumen ERD ini adalah:
- ✅ Siap dijadikan dasar **migration schema**
- ✅ Siap untuk **Prisma / Laravel Migration**
- ✅ Sinkron dengan PRD & Blueprint

---

## 8. Next Step (Opsional)

- Generate **Prisma Schema / SQL Migration**
- Buat **API Contract (OpenAPI / Swagger)**
- Buat **query optimization checklist**

---

## 9. Status Implementasi (Update: 24 Februari 2026)

### ✅ Implemented
Schema Prisma telah diimplementasikan di `prisma/schema.prisma` dengan model:
- **User** - Dengan indexing pada role, status, email
- **Courier** - Dengan indexing pada isVerified, userId
- **Delivery** - Dengan indexing pada status, courierId+status, createdAt, trackingCode
- **DeliveryLog** - Dengan indexing pada deliveryId, status, createdAt
- **ProofOfDelivery** - Unique pada deliveryId
- **AuditLog** - Dengan indexing pada userId, entity+entityId, createdAt

### 🔧 Implementation Notes
- **Database**: MySQL (production) / SQLite (development)
- **PK Type**: Int (autoincrement) - dapat diubah ke BIGINT UNSIGNED untuk skala besar
- **Timestamp**: UTC dengan timezone handling di aplikasi
- **Relations**: Semua foreign key telah dikonfigurasi dengan onDelete: Cascade

### 📄 File Terkait
- `prisma/schema.prisma` - Implementasi Prisma schema
- `prisma/seed.ts` - Seed data untuk development

### ⚠️ Catatan Skala Besar
Untuk production dengan data besar:
- Pertimbangkan partitioning pada `audit_logs` dan `delivery_logs`
- Tambahkan composite index sesuai query pattern real
- Gunakan connection pooling untuk database connections

---

**ERD ini WAJIB dijadikan referensi sebelum implementasi database.**

**Status: ✅ IMPLEMENTED**

