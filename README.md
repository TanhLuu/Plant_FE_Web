# PlantCare Admin Web

Ứng dụng web **quản trị** dành cho **Admin** và **Chuyên gia (Expert)** của hệ thống PlantCare, xây dựng với Next.js 16 và TypeScript theo cấu trúc Feature-based Clean Architecture.

## Phạm vi

Trang web này **chỉ dành cho Admin/Expert**. Người dùng thường (role `user`) sử dụng ứng dụng mobile riêng (xem `Plant_FE`). FE-Web tập trung vào:

- Quản lý tư vấn từ người dùng (xem, nhận, hoàn thành)
- Thống kê tổng quan hệ thống
- Quản lý loài cây, triệu chứng và người dùng (Admin)
- Hồ sơ và đánh giá chuyên gia

## Cấu trúc Project

```
src/
├── app/
│   ├── (dashboard)/          # Yêu cầu role admin/expert
│   │   ├── dashboard/        # Thống kê tổng quan
│   │   ├── admin/            # users, consultations, ratings (chỉ admin)
│   │   ├── expert/           # consultations (chat), profile, ratings
│   │   ├── species/          # Quản lý loài cây (chỉ admin)
│   │   ├── symptoms/         # Quản lý triệu chứng (chỉ admin)
│   │   └── profile/          # Tài khoản
│   └── auth/                 # login, forgot-password
├── core/
│   ├── auth/                 # Lưu phiên đăng nhập (cookie)
│   ├── constants/            # API endpoints, role
│   ├── errors/               # Error classes
│   ├── network/              # Axios client, tự làm mới token
│   └── store/                # AuthProvider (React Context)
├── features/                 # auth, care, chat, consultation, dashboard,
│                             # expert, plants, species, symptom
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

Cần backend [PRM_Plant_BE_Microservice](https://github.com/TanhLuu/PRM_Plant_BE_Microservice) đang chạy; web gọi API qua gateway. Danh sách endpoint nằm trong `src/core/constants/api.constants.ts`.

## Kiểm tra

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Phiên đăng nhập

- Khi access token hết hạn, client làm mới token một lần cho tất cả request đang chờ rồi gửi lại.
- Nếu không làm mới được, phiên bị xóa và người dùng quay về trang đăng nhập.
- Token nằm trong cookie do JavaScript đọc được (`SameSite=Strict`, `Secure` khi chạy HTTPS), nên vẫn cần chống XSS. Hướng cải tiến: chuyển refresh token sang cookie `HttpOnly` do backend đặt.

## Role Guard

Layout `(dashboard)/layout.tsx` sẽ tự động:
- Redirect về `/auth/login` nếu chưa đăng nhập
- Logout + redirect nếu role không phải `admin` hoặc `expert`
- Chuyển chuyên gia về `/dashboard` nếu mở trang chỉ dành cho admin

Đây chỉ là lớp giao diện; quyền truy cập thật sự do backend kiểm tra.

## Công nghệ sử dụng

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State Management**: React Context
- **Form Handling**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Realtime**: SignalR
- **UI Components**: Lucide React
- **Notifications**: Sonner (toast)
- **Auth Storage**: js-cookie

## Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:52020
NEXT_PUBLIC_APP_NAME=PlantCare
```
