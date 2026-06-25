# PlantCare Frontend Implementation Plan
> Stack: Next.js 14 (App Router) · TypeScript · Tailwind CSS · Zustand · React Hook Form + Zod · Axios · Sonner

---

## 0. Conventions & Ground Rules

- **API base**: tất cả request đi qua `http://localhost:52020` (proxy đã config), prefix `/api/*`
- **Auth header**: `Authorization: Bearer <accessToken>` trên mọi request cần auth
- **Response envelope**: mọi response đều wrap trong `ApiResponse<T>` → luôn đọc `.data`, check `.success`
- **Enums**: serialize dạng string (`"Pending"`, `"Watering"`, `"Mild"`), không dùng số
- **IDs**: dùng `number` (JS safe integer đủ dùng)
- **Dates**: ISO 8601 UTC string → parse với `new Date()` hoặc `date-fns`
- **No pagination**: backend trả full array → implement client-side pagination/filter ở FE
- **Roles trong JWT**: đọc claim `role` để route guard (`"Admin"` hoặc `"Expert"`)

---

## 1. Folder Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── layout.tsx
│   ├── (admin)/
│   │   ├── layout.tsx                  ← AdminLayout + route guard
│   │   ├── dashboard/page.tsx
│   │   ├── users/page.tsx
│   │   ├── species/page.tsx
│   │   ├── symptoms/page.tsx
│   │   └── consultations/page.tsx
│   └── (expert)/
│       ├── layout.tsx                  ← ExpertLayout + route guard
│       ├── dashboard/page.tsx
│       └── consultations/
│           ├── page.tsx                ← danh sách tất cả requests
│           └── [id]/page.tsx           ← chi tiết + accept/complete
├── components/
│   ├── ui/                             ← shadcn/ui components
│   ├── layout/
│   │   ├── AdminSidebar.tsx
│   │   ├── ExpertSidebar.tsx
│   │   ├── Navbar.tsx
│   │   └── NotificationBell.tsx
│   ├── shared/
│   │   ├── DataTable.tsx               ← reusable table với client-side pagination
│   │   ├── ConfirmDialog.tsx
│   │   ├── StatusBadge.tsx             ← ConsultationStatus colors
│   │   └── PageHeader.tsx
│   ├── admin/
│   │   ├── species/
│   │   │   ├── SpeciesTable.tsx
│   │   │   └── SpeciesFormDialog.tsx
│   │   ├── symptoms/
│   │   │   ├── SymptomTable.tsx
│   │   │   └── SymptomFormDialog.tsx
│   │   └── consultations/
│   │       └── AdminConsultationTable.tsx
│   └── expert/
│       └── consultations/
│           ├── ConsultationQueue.tsx
│           └── ConsultationActionDialog.tsx
├── lib/
│   ├── axios.ts                        ← Axios instance + interceptors
│   ├── auth.ts                         ← decode JWT, check role
│   └── utils.ts
├── services/
│   ├── auth.service.ts
│   ├── user.service.ts
│   ├── species.service.ts
│   ├── symptoms.service.ts
│   ├── consultation.service.ts
│   ├── notification.service.ts
│   └── dashboard.service.ts
├── stores/
│   ├── auth.store.ts                   ← Zustand: user, tokens
│   └── notification.store.ts           ← Zustand: unread count
├── types/
│   ├── api.types.ts                    ← ApiResponse<T>, enums
│   ├── auth.types.ts
│   ├── user.types.ts
│   ├── species.types.ts
│   ├── symptom.types.ts
│   ├── consultation.types.ts
│   └── notification.types.ts
└── hooks/
    ├── useAuth.ts
    ├── useNotifications.ts
    └── useConfirm.ts
```

---

## 2. Types (src/types/)

### api.types.ts
```ts
export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T | null
  errors?: string[]
}

export type UserRole = 'User' | 'Expert' | 'Admin'
export type LightLevel = 'Low' | 'Medium' | 'High'
export type CareActionType = 'Watering' | 'Fertilizing' | 'Pruning' | 'Repotting' | 'PestControl' | 'Other'
export type ConsultationStatus = 'Pending' | 'Accepted' | 'Rejected' | 'Completed' | 'Cancelled'
export type SeverityLevel = 'Mild' | 'Moderate' | 'Severe'
export type NotificationType =
  | 'WateringReminder' | 'FertilizingReminder' | 'ConsultationResponse'
  | 'AIAnalysisComplete' | 'ExpertAdvice' | 'System'
```

### auth.types.ts
```ts
export interface UserDto {
  id: number
  fullName: string
  email: string
  avatarUrl: string | null
  isActive: boolean
  role: UserRole
  createdAt: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  expiresAt: string
  user: UserDto
}
```

### consultation.types.ts
```ts
export interface ConsultationDto {
  id: number
  userId: number
  userName: string
  expertId: number | null
  expertName: string | null
  plantId: number
  plantName: string
  subject: string
  description: string
  expertNotes: string | null
  recommendations: string | null
  status: ConsultationStatus
  severity: SeverityLevel
  resolvedAt: string | null
  createdAt: string
}
```

### species.types.ts
```ts
export interface PlantSpeciesDto {
  id: number
  speciesName: string
  scientificName: string | null
  recommendedWaterIntervalDays: number
  lightLevel: LightLevel
  description: string | null
  careInstructions: string | null
}
```

### notification.types.ts
```ts
export interface NotificationDto {
  id: number
  userId: number
  title: string
  message: string
  notificationType: NotificationType | null
  isRead: boolean
  createdAt: string
}
```

---

## 3. Axios Setup (src/lib/axios.ts)

```ts
// Tạo instance với baseURL proxy
// Request interceptor: gắn Authorization header từ store
// Response interceptor:
//   - Nếu 401 → gọi /api/auth/refresh với refreshToken
//   - Nếu refresh thành công → update store, retry request gốc
//   - Nếu refresh thất bại → clear store, redirect /login
```

**Lưu ý quan trọng:**
- Dùng `axios.create()` riêng để tránh infinite loop khi refresh
- Queue các request 401 đang pending trong lúc đang refresh
- `expiresAt` từ login response → có thể proactive refresh trước khi hết hạn

---

## 4. Auth Store (src/stores/auth.store.ts)

```ts
// Zustand store persist vào localStorage
interface AuthState {
  user: UserDto | null
  accessToken: string | null
  refreshToken: string | null
  expiresAt: string | null
  setAuth: (data: AuthResponse) => void
  clearAuth: () => void
  isAdmin: () => boolean
  isExpert: () => boolean
}
```

**Note:** Dùng `zustand/middleware` `persist` để giữ auth qua refresh trang.

---

## 5. Route Guards

Tạo `(admin)/layout.tsx` và `(expert)/layout.tsx`:

```tsx
// (admin)/layout.tsx
// - Đọc user từ auth store
// - Nếu chưa login → redirect /login
// - Nếu role !== 'Admin' → redirect /unauthorized
// - Render AdminSidebar + children

// (expert)/layout.tsx  
// - Nếu role không phải 'Expert' hoặc 'Admin' → redirect /unauthorized
```

---

## 6. Services (src/services/)

Mỗi service export các function async gọi axios instance, trả về `ApiResponse<T>`.

### auth.service.ts
| Function | Method | Endpoint |
|---|---|---|
| `login(email, password)` | POST | `/api/auth/login` |
| `logout(refreshToken)` | POST | `/api/auth/logout` |
| `refreshToken(token)` | POST | `/api/auth/refresh` |
| `changePassword(current, new)` | POST | `/api/users/change-password` |

### species.service.ts (Admin only)
| Function | Method | Endpoint |
|---|---|---|
| `getSpecies()` | GET | `/api/species` |
| `getSpeciesById(id)` | GET | `/api/species/{id}` |
| `createSpecies(dto)` | POST | `/api/species` |
| `updateSpecies(id, dto)` | PUT | `/api/species/{id}` |
| `deleteSpecies(id)` | DELETE | `/api/species/{id}` |

### symptoms.service.ts (Admin only)
| Function | Method | Endpoint |
|---|---|---|
| `getSymptoms()` | GET | `/api/symptoms` |
| `createSymptom(dto)` | POST | `/api/symptoms` |
| `updateSymptom(id, dto)` | PUT | `/api/symptoms/{id}` |
| `deleteSymptom(id)` | DELETE | `/api/symptoms/{id}` |

### consultation.service.ts
| Function | Method | Endpoint | Role |
|---|---|---|---|
| `getMyConsultations()` | GET | `/api/consultations` | both |
| `getConsultationById(id)` | GET | `/api/consultations/{id}` | both |
| `getAllRequests()` | GET | `/api/expert/requests` | expert/admin |
| `acceptConsultation(id)` | PUT | `/api/expert/{id}/accept` | expert/admin |
| `completeConsultation(id, dto)` | PUT | `/api/expert/{id}/complete` | expert/admin |
| `getAdminConsultations()` | GET | `/api/admin/consultations` | admin |

### notification.service.ts
| Function | Method | Endpoint |
|---|---|---|
| `getNotifications()` | GET | `/api/notifications` |
| `getUnreadCount()` | GET | `/api/notifications/unread/count` |
| `markAsRead(id)` | PUT | `/api/notifications/{id}/read` |
| `markAllRead()` | PUT | `/api/notifications/read-all` |

### dashboard.service.ts
| Function | Method | Endpoint | Role |
|---|---|---|---|
| `getUserDashboard()` | GET | `/api/dashboard/user` | both |
| `getAdminStats()` | GET | `/api/admin/stats` | admin |
| `getAdminPendingCount()` | GET | `/api/admin/consultations/pending/count` | admin |

---

## 7. Pages & Components

---

### 7.1 Shared: Login Page `/login`

**Route:** `app/(auth)/login/page.tsx`

**UI:**
- Form: Email + Password fields
- React Hook Form + Zod validation
- Submit → `auth.service.login()` → lưu vào auth store
- Sau login: đọc `user.role` → redirect `/admin/dashboard` hoặc `/expert/dashboard`

**Zod schema:**
```ts
z.object({
  email: z.string().email(),
  password: z.string().min(6)
})
```

---

### 7.2 Shared: NotificationBell

**Component:** `components/layout/NotificationBell.tsx`

- Hiển thị icon chuông + badge số unread (`/api/notifications/unread/count`)
- Click → dropdown list notifications (gọi `/api/notifications`)
- Click từng item → `markAsRead(id)`, cập nhật store
- Button "Mark all read" → `markAllRead()`
- Poll unread count mỗi 60s (không có WebSocket)
- Store unread count trong `notification.store.ts`

---

### 7.3 Shared: StatusBadge

```tsx
// Map ConsultationStatus → màu Tailwind
const STATUS_COLORS = {
  Pending: 'bg-yellow-100 text-yellow-800',
  Accepted: 'bg-blue-100 text-blue-800',
  Completed: 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
  Cancelled: 'bg-gray-100 text-gray-800',
}
```

---

### 7.4 DataTable (shared)

- Props: `columns`, `data`, `pageSize` (default 10)
- Client-side pagination
- Client-side search/filter theo string
- Loading skeleton state

---

## 8. Admin Pages

---

### 8.1 Admin Dashboard `/admin/dashboard`

**API calls:**
- `GET /api/admin/stats`
- `GET /api/admin/consultations/pending/count`

**UI:**
```
┌─────────────────────────────────────────┐
│  Stat Cards (2x3 grid)                  │
│  [Total Users] [Total Experts]          │
│  [Total Plants] [Total Consultations]   │
│  [Pending ⚠️]  [Completed ✓]           │
└─────────────────────────────────────────┘
```

- Mỗi card hiển thị số + icon + label
- Card "Pending" highlight màu warning nếu > 0
- Link "View all" từ card Consultations → `/admin/consultations`

---

### 8.2 Admin Species Management `/admin/species`

**API calls:** `getSpecies()`, `createSpecies()`, `updateSpecies()`, `deleteSpecies()`

**UI:**
```
┌─────────────────────────────────────────┐
│  [+ Add Species]              [Search]  │
├─────────────────────────────────────────┤
│  Table: Name | Scientific | Water(days) │
│         | Light | Actions(Edit/Delete)  │
├─────────────────────────────────────────┤
│  Pagination                             │
└─────────────────────────────────────────┘
```

**SpeciesFormDialog** (dùng cho cả Create và Edit):
- Fields: `speciesName`*, `scientificName`, `recommendedWaterIntervalDays`*, `recommendedLightLevel` (Select: Low/Medium/High), `description`, `careInstructions`
- Zod validation: name required max 100, waterInterval required positive int

**Delete flow:**
- Click Delete → `ConfirmDialog` "Bạn có chắc muốn xóa?"
- Confirm → `deleteSpecies(id)` → toast success → refetch list

---

### 8.3 Admin Symptoms Management `/admin/symptoms`

**API calls:** `getSymptoms()`, `createSymptom()`, `updateSymptom()`, `deleteSymptom()`

**UI:** Tương tự Species nhưng đơn giản hơn:
```
┌─────────────────────────────────────────┐
│  [+ Add Symptom]              [Search]  │
├─────────────────────────────────────────┤
│  Table: Name | Description | Actions    │
└─────────────────────────────────────────┘
```

**SymptomFormDialog:**
- Fields: `symptomName`*, `description`

---

### 8.4 Admin Consultations `/admin/consultations`

**API calls:** `getAdminConsultations()`

**UI:**
```
┌─────────────────────────────────────────┐
│  Filter: [All Status ▼] [Severity ▼]   │
├─────────────────────────────────────────┤
│  Table: ID | User | Plant | Subject     │
│         | Severity | Status | Expert    │
│         | Date | [View Detail]          │
└─────────────────────────────────────────┘
```

- Read-only view cho Admin (Admin không accept/complete consultation, chỉ xem)
- Click "View Detail" → modal hoặc side panel với full `ConsultationDto`
- Filter client-side theo status và severity

---

## 9. Expert Pages

---

### 9.1 Expert Dashboard `/expert/dashboard`

**API calls:**
- `GET /api/dashboard/user` (dashboard chung)
- `GET /api/expert/requests` (lấy tất cả consultations để đếm)

**UI:**
```
┌─────────────────────────────────────────┐
│  Stat Cards                             │
│  [Pending Requests ⚠️] [Accepted]      │
│  [Completed]            [Rejected]      │
└─────────────────────────────────────────┘
│  Recent Requests (top 5 Pending)        │
│  [Subject] [User] [Severity] [Accept]  │
└─────────────────────────────────────────┘
```

- Đếm theo status từ data `getAllRequests()`
- Link "View all" → `/expert/consultations`

---

### 9.2 Expert Consultation Queue `/expert/consultations`

**API calls:** `getAllRequests()`

**UI:**
```
┌─────────────────────────────────────────┐
│  Tabs: [All] [Pending] [Accepted] [Done]│
├─────────────────────────────────────────┤
│  Table: Subject | User | Plant          │
│         | Severity | Status | Date      │
│         | [View / Accept / Complete]    │
└─────────────────────────────────────────┘
```

- Tab filter client-side theo status
- Action buttons thay đổi theo status:
  - `Pending` → button **Accept**
  - `Accepted` → button **Complete / Reject**
  - `Completed / Rejected / Cancelled` → button **View**

---

### 9.3 Expert Consultation Detail `/expert/consultations/[id]`

**API calls:**
- `getConsultationById(id)`
- `acceptConsultation(id)` hoặc `completeConsultation(id, dto)`

**UI:**
```
┌─────────────────────────────────────────┐
│  [← Back]                               │
│  Subject: Yellow leaves issue           │
│  User: John Doe | Plant: My Monstera    │
│  Severity: [Moderate] Status: [Pending] │
├─────────────────────────────────────────┤
│  Description:                           │
│  "Leaves turning yellow..."             │
├─────────────────────────────────────────┤
│  [Accept Request]                       │
└─────────────────────────────────────────┘

// Nếu status === 'Accepted':
┌─────────────────────────────────────────┐
│  Expert Response                        │
│  Expert Notes: [textarea]               │
│  Recommendations: [textarea]            │
│  Action: [Complete ▼] [Reject] [Cancel] │
│  [Submit]                               │
└─────────────────────────────────────────┘
```

**ConsultationActionDialog (Complete flow):**
- Zod schema: `status` required (`Completed | Rejected | Cancelled`), `expertNotes` optional, `recommendations` optional
- Sau submit → toast success → reload detail

---

## 10. Shared: Profile & Settings

**Route:** `app/(admin)/profile/page.tsx` và `app/(expert)/profile/page.tsx` (hoặc shared route)

**API calls:** `GET /api/users/me`, `PUT /api/users/profile`, `POST /api/users/change-password`

**UI:**
- Tab "Profile": form fullName + avatarUrl (text input URL)
- Tab "Security": form currentPassword + newPassword + confirmNewPassword
- **Quan trọng:** Sau đổi password thành công → force logout (backend revoke tất cả refresh token) → redirect /login + toast thông báo

---

## 11. Zod Schemas (tổng hợp)

```ts
// species
z.object({
  speciesName: z.string().min(1).max(100),
  scientificName: z.string().max(150).nullable().optional(),
  recommendedWaterIntervalDays: z.number().int().positive(),
  recommendedLightLevel: z.enum(['Low', 'Medium', 'High']),
  description: z.string().max(1000).nullable().optional(),
  careInstructions: z.string().max(2000).nullable().optional(),
})

// symptom
z.object({
  symptomName: z.string().min(1).max(100),
  description: z.string().max(500).nullable().optional(),
})

// consultation complete
z.object({
  status: z.enum(['Completed', 'Rejected', 'Cancelled']),
  expertNotes: z.string().nullable().optional(),
  recommendations: z.string().nullable().optional(),
})

// change password
z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6),
  confirmNewPassword: z.string(),
}).refine(d => d.newPassword === d.confirmNewPassword, {
  message: 'Passwords do not match',
  path: ['confirmNewPassword'],
})

// profile
z.object({
  fullName: z.string().min(1).max(100),
  avatarUrl: z.string().url().nullable().optional(),
})
```

---

## 12. Error Handling Convention

```ts
// Trong mọi service call, wrap bằng try/catch
// Toast error từ response.data.message hoặc fallback message
try {
  const res = await speciesService.deleteSpecies(id)
  if (res.success) {
    toast.success('Deleted successfully')
    refetch()
  }
} catch (err) {
  const msg = axios.isAxiosError(err)
    ? err.response?.data?.message ?? 'Something went wrong'
    : 'Network error'
  toast.error(msg)
}
```

---

## 13. Implementation Order (Sprint)

### Sprint 1 — Foundation
1. Setup types (`api.types.ts`, `auth.types.ts`, tất cả DTO types)
2. Axios instance + interceptors (auth header + refresh token logic)
3. Auth store (Zustand + persist)
4. Login page + form validation
5. Route guard layouts cho admin và expert

### Sprint 2 — Admin Core
6. AdminSidebar + Navbar + NotificationBell (polling)
7. Admin Dashboard page
8. Species CRUD (Table + FormDialog + ConfirmDialog)
9. Symptoms CRUD

### Sprint 3 — Expert Core
10. ExpertSidebar + layout
11. Expert Dashboard
12. Consultation Queue (list + tabs + filter)
13. Consultation Detail + Accept/Complete actions

### Sprint 4 — Polish
14. Admin Consultations (read-only view)
15. Profile & Change Password (cả 2 role)
16. DataTable pagination + search hoàn chỉnh
17. Loading skeletons, empty states, error boundaries
18. Responsive mobile check

---

## 14. Gotchas & Notes cho AI Agent

- **Token refresh**: Dùng một biến `isRefreshing` + request queue để tránh multiple refresh calls đồng thời
- **No real-time**: Không có WebSocket → poll `/api/notifications/unread/count` mỗi 60s
- **Species GET public**: `/api/species` không cần auth (dùng khi cần dropdown chọn species)
- **Admin vs Expert consultations**: Admin dùng `/api/admin/consultations` (xem all), Expert dùng `/api/expert/requests` (cũng xem all nhưng endpoint riêng)
- **Complete endpoint**: `status` field trong body accept `"Completed" | "Rejected" | "Cancelled"` — không chỉ "Completed"
- **avatarUrl trong profile**: Là text URL tự nhập, không có file upload endpoint
- **Consultation flow**: `Pending → Accepted → Completed/Rejected/Cancelled`. Expert chỉ được accept khi `Pending`, chỉ được complete/reject khi `Accepted`
- **Password change**: Sau thành công phải clearAuth() và redirect login — backend đã revoke tất cả tokens
- **Nullable fields**: Luôn handle null cho `expertId`, `expertName`, `expertNotes`, `recommendations`, `resolvedAt` trong ConsultationDto
