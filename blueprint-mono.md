# Blueprint Struktur Monorepo - Kirim Cepat

## 1. Arsitektur yang Diminta

Berdasarkan kebutuhan spesifik:
- **Backend**: NestJS (API terpisah dari Next.js)
- **Mobile App**: Flutter (untuk kurir)
- **Web Customer**: Next.js (PWA)
- **Web Admin**: Next.js

---

## 2. Struktur Monorepo (Opsi A: Separate Next.js Apps)

```
kirim-cepat/
├── apps/
│   ├── web-customer/       # Next.js - Customer Portal (PWA)
│   ├── web-admin/          # Next.js - Admin Dashboard
│   ├── api/                # NestJS - Backend API
│   └── mobile-courier/     # Flutter - Courier App
```

---

## 3. Struktur Lengkap

```
kirim-cepat/
├── apps/
│   ├── web-customer/           # Next.js - Customer Portal (PWA)
│   │   ├── src/
│   │   │   ├── app/            # App Router
│   │   │   ├── components/     # Customer-specific components
│   │   │   └── ...
│   │   ├── package.json
│   │   ├── next.config.js
│   │   └── manifest.json       # PWA manifest
│   │
│   ├── web-admin/              # Next.js - Admin Dashboard
│   │   ├── src/
│   │   │   ├── app/            # App Router
│   │   │   ├── components/     # Admin-specific components
│   │   │   └── ...
│   │   ├── package.json
│   │   └── next.config.js
│   │
│   ├── api/                    # NestJS - Backend API
│   │   ├── src/
│   │   │   ├── modules/        # NestJS modules
│   │   │   ├── common/         # Shared decorators, guards
│   │   │   └── ...
│   │   ├── package.json
│   │   └── nest-cli.json
│   │
│   └── mobile-courier/         # Flutter - Courier App
│       ├── lib/
│       │   ├── src/
│       │   │   ├── screens/
│       │   │   ├── widgets/
│       │   │   └── services/
│       │   └── main.dart
│       ├── pubspec.yaml
│       └── android/
│
├── packages/
│   ├── database/               # Prisma Schema & Client
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   ├── src/
│   │   │   └── index.ts        # PrismaClient
│   │   └── package.json
│
│   ├── shared/                 # Shared Types (DTOs, Entities)
│   │   ├── src/
│   │   │   ├── dto/            # Data Transfer Objects
│   │   │   ├── interfaces/    # TypeScript interfaces
│   │   │   └── enums/
│   │   └── package.json
│
│   ├── api-client/             # API Client (axios/fetch wrapper)
│   │   ├── src/
│   │   │   ├── index.ts        # Base axios instance
│   │   │   ├── deliveries.ts  # Delivery API
│   │   │   ├── auth.ts         # Auth API
│   │   │   └── ...
│   │   └── package.json
│
│   ├── ui/                     # Shared UI Components (React)
│   │   ├── src/
│   │   │   ├── Button.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Card.tsx
│   │   │   └── ...
│   │   └── package.json
│
│   ├── config/                 # Shared Configuration
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   └── constants.ts
│   │   └── package.json
│
│   └── flutter-shared/         # Shared Flutter code (optional)
│       ├── lib/
│       │   ├── src/
│       │   │   ├── models/
│       │   │   ├── api/
│       │   │   └── utils/
│       │   └── pubspec.yaml
│
├── turbo.json                  # Turborepo config
├── pnpm-workspace.yaml         # pnpm workspaces
├── package.json                # Root package.json
├── tsconfig.json               # Base TypeScript config
└── README.md
```

---

## 4. Diagram Arsitektur

```mermaid
graph TB
    subgraph "Frontend - Web"
        WC[Web Customer<br/>Next.js PWA]
        WA[Web Admin<br/>Next.js]
    end

    subgraph "Mobile"
        MC[Mobile Courier<br/>Flutter]
    end

    subgraph "Backend"
        API[NestJS API]
        DB[(MySQL)]
    end

    subgraph "Shared Packages"
        DB_PKG[database<br/>Prisma]
        SHARED[shared<br/>Types DTOs]
        API_CLIENT[api-client]
        UI[ui-components]
    end

    WC --> API
    WA --> API
    MC --> API

    API --> DB
    API --> DB_PKG
    API --> SHARED

    WC --> UI
    WA --> UI
    WC --> API_CLIENT
    WA --> API_CLIENT
    MC --> SHARED
```

---

## 5. Detail Setiap App

### 5.1 API (NestJS)
```
apps/api/
├── src/
│   ├── modules/
│   │   ├── auth/          # Login, register, JWT
│   │   ├── deliveries/   # Delivery CRUD
│   │   ├── couriers/     # Courier management
│   │   ├── customers/    # Customer management
│   │   ├── orders/       # Order management
│   │   ├── pricing/      # Pricing/ongkir
│   │   └── ...
│   ├── common/
│   │   ├── decorators/
│   │   ├── guards/
│   │   ├── filters/
│   │   └── interceptors/
│   ├── config/
│   ├── app.module.ts
│   └── main.ts
├── package.json
└── nest-cli.json
```

**Endpoint Examples:**
- `POST /api/auth/login`
- `GET /api/deliveries`
- `POST /api/deliveries/calculate-cost`
- `GET /api/couriers/jobs/available`

### 5.2 Web Customer (Next.js PWA)
```
apps/web-customer/
├── src/
│   ├── app/
│   │   ├── (auth)/        # Login, register pages
│   │   ├── (customer)/    # Dashboard, deliveries, tracking
│   │   ├── deliveries/    # Create, list, detail
│   │   └── tracking/      # Track shipment
│   ├── components/
│   │   ├── ui/            # Dari packages/ui
│   │   ├── forms/         # SenderForm, ReceiverForm
│   │   └── maps/          # MapPicker
│   ├── hooks/             # useDelivery, useAuth
│   ├── services/          # API calls (packages/api-client)
│   └── stores/            # Zustand/Context (jika perlu)
├── public/
│   └── manifest.json      # PWA manifest
├── next.config.js
└── package.json
```

**PWA Features:**
- manifest.json dengan theme colors
- Service worker untuk offline
- Installable di mobile

### 5.3 Web Admin (Next.js)
```
apps/web-admin/
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   ├── deliveries/
│   │   ├── couriers/
│   │   ├── customers/
│   │   ├── reports/
│   │   └── settings/
│   ├── components/
│   │   ├── ui/            # Dari packages/ui
│   │   ├── tables/        # Data tables
│   │   └── charts/        # Dashboard charts
│   └── lib/
├── next.config.js
└── package.json
```

### 5.4 Mobile Courier (Flutter)
```
apps/mobile-courier/
├── lib/
│   ├── src/
│   │   ├── screens/
│   │   │   ├── login/
│   │   │   ├── dashboard/
│   │   │   ├── jobs/           # Available jobs
│   │   │   ├── pickup/         # Pickup confirmation
│   │   │   ├── delivery/       # Delivery confirmation
│   │   │   └── profile/
│   │   ├── widgets/            # Reusable widgets
│   │   ├── services/           # API calls
│   │   │   ├── api_service.dart
│   │   │   └── auth_service.dart
│   │   ├── models/             # Dari packages/shared
│   │   └── utils/
│   └── main.dart
├── pubspec.yaml
├── android/
└── ios/
```

**Flutter Dependencies dari shared:**
- http package untuk API calls
- json_serializable untuk JSON parsing
- shared models dari Dart

---

## 6. Package.json Structure

### Root package.json
```json
{
  "name": "kirim-cepat-monorepo",
  "private": true,
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "dev:web-customer": "turbo run dev --filter=web-customer",
    "dev:web-admin": "turbo run dev --filter=web-admin",
    "dev:api": "turbo run dev --filter=api",
    "dev:mobile": "flutter run -d <device>",
    "lint": "turbo run lint",
    "test": "turbo run test"
  },
  "devDependencies": {
    "turbo": "^2.0.0"
  }
}
```

### pnpm-workspace.yaml
```yaml
packages:
  - 'apps/*'
  - 'packages/*'
  - 'apps/mobile-courier'  # Skip karena Flutter
```

### turbo.json
```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "build/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true,
      "dependencies": ["^db:generate"]
    },
    "lint": {},
    "test": {}
  }
}
```

---

## 7. Shared Packages Detail

### 7.1 packages/database
```typescript
// schema.prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  role      Role     @default(CUSTOMER)
  ...
}

enum Role {
  ADMIN
  CUSTOMER
  COURIER
}
```

### 7.2 packages/shared (TypeScript + Dart compatible)
```typescript
// DTOs - harus compatible dengan JSON
export interface DeliveryDTO {
  id: string;
  trackingCode: string;
  sender: SenderInfo;
  receiver: ReceiverInfo;
  status: DeliveryStatus;
  cost: number;
}

// Enums
export enum DeliveryStatus {
  PENDING = 'PENDING',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED'
}
```

**Note**: Flutter tidak bisa import TypeScript langsung. Gunakan:
- Manual copy shared types ke Flutter
- Atau generate Dart classes dari TypeScript

### 7.3 packages/api-client
```typescript
import axios from 'axios';
import type { DeliveryDTO, CreateDeliveryDTO } from '@kirim-cepat/shared';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
});

export const deliveryApi = {
  create: (data: CreateDeliveryDTO) => api.post('/deliveries', data),
  list: (params: ListParams) => api.get('/deliveries', { params }),
  calculateCost: (data: CostParams) => api.post('/deliveries/calculate-cost', data),
};
```

---

## 8. Komunikasi Antar App

```mermaid
sequenceDiagram
    participant Customer as Web Customer
    participant Admin as Web Admin
    participant Courier as Mobile Flutter
    participant API as NestJS

    Customer->>API: POST /deliveries (create)
    API->>API: Validate & save to DB
    API-->>Customer: Return delivery info

    Admin->>API: GET /deliveries (manage)
    API-->>Admin: Return delivery list

    API->>Courier: WebSocket / jobs/available
    Courier->>API: POST /jobs/:id/accept

    Courier->>API: PATCH /deliveries/:id/status
    API-->>Customer: Real-time update via WebSocket
```

---

## 9. Langkah Migrasi

### Fase 1: Setup Monorepo
- [ ] Setup Turborepo + pnpm workspaces
- [ ] Buat struktur folder `apps/` dan `packages/`

### Fase 2: Extract Backend ke NestJS
- [ ] Pindahkan API routes ke `apps/api/` (NestJS)
- [ ] Setup Prisma di `packages/database`
- [ ] Setup shared DTOs di `packages/shared`

### Fase 3: Refactor Next.js ke Apps Terpisah
- [ ] Pindahkan customer pages ke `apps/web-customer/`
- [ ] Pindahkan admin pages ke `apps/web-admin/`
- [ ] Setup PWA manifest

### Fase 4: Flutter Mobile App
- [ ] Buat `apps/mobile-courier/`
- [ ] Copy shared types (manual atau generate)
- [ ] Implementasi screens

### Fase 5: Cleanup
- [ ] Hapus old API routes di `app/api/`
- [ ] Update imports ke packages baru

---

## 10. Pertimbangan Penting

### Cross-Language Sharing
| Cara | Deskripsi |
|------|-----------|
| **Manual copy** | Copy TypeScript types ke Dart manually |
| **JSON Schema** | Generate Dart dari JSON schema |
| **OpenAPI** | Generate both TS & Dart dari OpenAPI spec |

**Rekomendasi**: Manual copy untuk MVP, OpenAPI untuk scale

### Environment Variables
```bash
# Root .env
DATABASE_URL=mysql://...

# apps/api/.env
PORT=3001
DATABASE_URL=...

# apps/web-customer/.env
NEXT_PUBLIC_API_URL=http://localhost:3001

# apps/web-admin/.env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Deployment
- **Vercel**: web-customer, web-admin
- **Railway/Render**: api (NestJS)
- **Firebase/Supabase**: Flutter hosting

---

## 11. Kesimpulan

Struktur monorepo ini memisahkan:
- **Backend** → NestJS (apps/api)
- **Web Customer** → Next.js PWA (apps/web-customer)
- **Web Admin** → Next.js (apps/web-admin)
- **Mobile Courier** → Flutter (apps/mobile-courier)

Dengan shared packages:
- **database** - Prisma schema
- **shared** - TypeScript types/DTOs
- **api-client** - HTTP client untuk web
- **ui** - React components

Keuntungan: Consistency, maintainability, dan developer experience yang baik.