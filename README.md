# PlantCare Admin Web

Ứng dụng web **quản trị** dành cho **Admin** và **Chuyên gia (Expert)** của hệ thống PlantCare, xây dựng với Next.js 14 và TypeScript theo cấu trúc Feature-based Clean Architecture.

## Phạm vi

Trang web này **chỉ dành cho Admin/Expert**. Người dùng thường (role `user`) sử dụng ứng dụng mobile riêng (xem `Plant_FE`). FE-Web tập trung vào:

- Quản lý tư vấn từ người dùng (xem, nhận, hoàn thành)
- Thống kê tổng quan hệ thống
- Theo dõi thông báo & insights từ AI
- Quản lý lịch chăm sóc được AI đề xuất

## Cấu trúc Project

```
src/
├── app/                      # Next.js App Router
│   ├── (dashboard)/          # Dashboard layout group (yêu cầu role admin/expert)
│   │   ├── dashboard/        # Thống kê admin
│   │   ├── consultations/    # Danh sách + chi tiết tư vấn
│   │   ├── notifications/    # Trang thông báo
│   │   └── ai-insights/      # AI stats & schedule
│   ├── auth/
│   │   └── login/            # Trang đăng nhập (chỉ admin/expert)
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Trang chủ
├── core/                     # Core utilities
│   ├── constants/            # API endpoints, auth constants
│   ├── errors/               # Error classes
│   ├── network/              # API client (axios)
│   └── store/                # Zustand stores (auth)
├── features/                 # Feature modules
│   ├── auth/                 # login, logout, getCurrentUser
│   ├── plants/               # read-only plant + species
│   ├── care/                 # read-only care logs & symptoms
│   ├── ai/                   # AI stats & schedule
│   ├── consultation/         # consultations + expert accept/complete
│   └── notification/         # notifications + admin stats
└── lib/                      # Shared utilities
```

## Cài đặt

```bash
# Cài dependencies
npm install

# Copy file env
cp .env.example .env.local

# Chạy dev server
npm run dev

# Build production
npm run build
```

## API Endpoints đang sử dụng

### Auth (Admin/Expert login)
- POST `/api/auth/login` - Đăng nhập
- POST `/api/auth/refresh` - Làm mới token
- POST `/api/auth/logout` - Đăng xuất
- GET `/api/users/me` - Thông tin user hiện tại

### Plants (read-only)
- GET `/api/plants` - Danh sách cây
- GET `/api/plants/{id}` - Chi tiết cây
- GET `/api/species` - Danh sách loài
- GET `/api/species/{id}` - Chi tiết loài

### Care (read-only)
- GET `/api/care/{plantId}/logs` - Lịch sử chăm sóc
- GET `/api/care/{plantId}/symptoms` - Triệu chứng của cây
- GET `/api/care/symptoms` - Danh sách triệu chứng

### AI (analytics)
- GET `/api/ai-assistant/stats` - Thống kê AI
- GET `/api/ai-assistant/schedule` - Lịch chăm sóc

### Consultation
- GET `/api/consultations` - Danh sách tư vấn
- GET `/api/consultations/{id}` - Chi tiết
- GET `/api/expert/requests` - Yêu cầu chờ expert
- PUT `/api/expert/{id}/accept` - Expert nhận
- PUT `/api/expert/{id}/complete` - Expert hoàn thành

### Notifications
- GET `/api/notifications` - Danh sách
- GET `/api/notifications/unread` - Chưa đọc
- GET `/api/notifications/unread/count` - Số lượng chưa đọc
- PUT `/api/notifications/{id}/read` - Đánh dấu đã đọc
- PUT `/api/notifications/read-all` - Đánh dấu tất cả

### Admin
- GET `/api/admin/stats` - Thống kê tổng quan
- GET `/api/admin/consultations` - Tất cả tư vấn
- GET `/api/admin/consultations/pending/count` - Số tư vấn chờ

### Health
- GET `/api/health` - Health check

## Role Guard

Layout `(dashboard)/layout.tsx` sẽ tự động:
- Redirect về `/auth/login` nếu chưa đăng nhập
- Logout + redirect nếu role không phải `admin` hoặc `expert`

## Công nghệ sử dụng

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod
- **HTTP Client**: Axios
- **UI Components**: Lucide React
- **Notifications**: Sonner (toast)
- **Auth Storage**: js-cookie

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:52020
NEXT_PUBLIC_APP_NAME=PlantCare
```
