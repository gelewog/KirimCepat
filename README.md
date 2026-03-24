# Kirim Cepat - Counter Pengantar Barang

Sistem manajemen pengantaran barang untuk counter pengiriman dengan multi-role (Kurir, Admin, Super Admin).

## 🚀 Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: MySQL dengan Prisma ORM
- **Authentication**: NextAuth.js (Credentials Provider)
- **File Upload**: Local storage (bisa di-upgrade ke S3)

## 📁 Struktur Project

```
kirim-cepat-web/
├── app/
│   ├── (auth)/          # Login & Register pages
│   ├── admin/           # Admin dashboard & deliveries
│   ├── courier/         # Courier dashboard & jobs
│   ├── super-admin/     # Super Admin dashboard, users, audit
│   ├── api/             # API routes
│   └── layout.tsx       # Root layout
├── components/
│   ├── ui/              # Shared UI components
│   └── Providers.tsx    # NextAuth provider
├── lib/
│   └── prisma.ts        # Prisma client instance
├── prisma/
│   └── schema.prisma    # Database schema
├── types/
│   ├── index.ts         # TypeScript types
│   └── next-auth.d.ts   # NextAuth type extensions
└── middleware.ts        # Route protection & RBAC
```

## 🔐 Roles & Permissions

### Kurir
- Register & Login
- View assigned jobs
- Accept/Reject jobs
- Update delivery status
- Upload proof of delivery
- View job history

### Admin
- Login (created by Super Admin)
- Create deliveries
- Assign couriers to deliveries
- Monitor delivery status
- View reports

### Super Admin
- Full system access
- User management (Admin & Courier)
- Audit log viewing
- System configuration

## 📊 Database Schema

### Models
- **User** - System users with role-based access
- **Courier** - Courier profile linked to User
- **Delivery** - Delivery/shipment records
- **DeliveryLog** - Status change history
- **ProofOfDelivery** - Photo evidence of delivery
- **AuditLog** - System activity logs

### Delivery Status Flow
```
MENUNGGU → DITUGASKAN → DITERIMA → DALAM_PERJALANAN → TERKIRIM
                                     ↘ GAGAL
```

## 🛠️ Setup & Installation

### Prerequisites
- Node.js 18+
- MySQL 8+
- npm/yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment Variables
```bash
cp .env.example .env
```

Edit `.env` dengan konfigurasi database Anda:
```env
DATABASE_URL="mysql://root:password@localhost:3306/kirim_cepat"
NEXTAUTH_SECRET="your-secret-key-min-32-characters"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Setup Database
```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database (development)
npm run db:push

# Or run migrations (production)
npm run db:migrate
```

### 4. Run Development Server
```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000)

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register as courier
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### Deliveries (Admin)
- `GET /api/deliveries` - List deliveries
- `POST /api/deliveries` - Create delivery
- `GET /api/deliveries/[id]` - Get delivery details
- `PUT /api/deliveries/[id]` - Update delivery
- `POST /api/deliveries/[id]/assign` - Assign courier

### Courier Jobs
- `GET /api/courier/jobs` - List assigned jobs
- `GET /api/courier/jobs/[id]` - Get job details
- `POST /api/courier/jobs/[id]/accept` - Accept job
- `PUT /api/courier/jobs/[id]/status` - Update status
- `POST /api/courier/jobs/[id]/proof` - Upload proof

### User Management (Super Admin)
- `GET /api/users` - List users
- `POST /api/users` - Create user
- `GET /api/users/[id]` - Get user
- `PUT /api/users/[id]` - Update user
- `DELETE /api/users/[id]` - Delete user

### Audit Log (Super Admin)
- `GET /api/audit` - Get audit logs

## 🎨 Features Implemented

### ✅ Authentication & Authorization
- Multi-role login
- Courier registration with admin approval
- Password hashing (bcrypt)
- JWT-based sessions
- RBAC middleware protection

### ✅ Courier Features
- Dashboard with job statistics
- Job listing with status filter
- Job acceptance workflow
- Status update (Diterima → Dalam Perjalanan → Terkirim)
- Photo proof upload (camera/gallery)
- Job history view

### ✅ Admin Features
- Dashboard with delivery statistics
- Create new deliveries
- Assign couriers to deliveries
- Monitor all deliveries
- Filter & search deliveries
- Delivery timeline view

### ✅ Super Admin Features
- System dashboard
- User management (CRUD)
- Courier verification
- User status management (Active/Suspended)
- Audit log with filters
- Activity monitoring

### ✅ Audit & Logging
- Automatic audit logging for user actions
- Delivery status change logging
- Login activity tracking

## 📱 Responsive Design

- Desktop-first approach
- Mobile-responsive layouts
- Collapsible sidebar for mobile
- Touch-friendly UI elements

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control (RBAC)
- Input validation
- File upload restrictions (type, size)
- CSRF protection via NextAuth

## 🚀 Build for Production

```bash
npm run build
npm start
```

## 📄 Default Users (Seed)

Untuk membuat user pertama, gunakan register sebagai kurir atau buat langsung di database:

```sql
-- Contoh membuat Super Admin pertama
INSERT INTO users (name, email, password, role, status) 
VALUES ('Super Admin', 'admin@kirimcepat.com', '$2a$10$...', 'SUPER_ADMIN', 'ACTIVE');
```

Password default: `admin123` (hash dengan bcrypt)

## 📈 Future Enhancements

- [ ] GPS tracking real-time
- [ ] Email/WhatsApp notifications
- [ ] Payment integration
- [ ] Mobile app (React Native)
- [ ] Analytics dashboard
- [ ] Export reports (PDF/Excel)
- [ ] Multi-language support

## 📞 Support

Untuk pertanyaan atau dukungan, hubungi tim development.

---

**© 2024 Kirim Cepat. All rights reserved.**
