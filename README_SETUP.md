# People Harmony - Hướng dẫn Setup

## Yêu cầu hệ thống

- Node.js (v18+)
- npm hoặc yarn
- Backend API đang chạy (hrplatformbackend)

## Cài đặt

1. **Cài đặt dependencies:**
```bash
npm install
```

2. **Cấu hình environment variables:**
Tạo file `.env.local` trong thư mục `people-harmony`:
```env
VITE_API_BASE_URL=http://localhost:5001/api
```

Đối với production, cập nhật URL API:
```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

3. **Chạy development server:**
```bash
npm run dev
```

Ứng dụng sẽ chạy tại `http://localhost:5173`

## Build cho Production

```bash
npm run build
```

Files sẽ được build vào thư mục `dist/`

## Cấu trúc dự án

- `src/pages/` - Các trang chính của ứng dụng
- `src/components/` - Các component tái sử dụng
- `src/services/` - API services và utilities
- `src/contexts/` - React contexts (Auth, Data)
- `public/locales/` - Files dịch (i18n)

## Đa ngôn ngữ (i18n)

Hệ thống hỗ trợ 2 ngôn ngữ:
- Tiếng Anh (en)
- Tiếng Thái (th)

Files dịch nằm trong `public/locales/{lang}/translation.json`

## Kết nối với Backend

Đảm bảo backend đang chạy tại port 5001 (hoặc cập nhật `VITE_API_BASE_URL` trong `.env.local`)

## Troubleshooting

### Lỗi kết nối API
- Kiểm tra backend đang chạy
- Kiểm tra `VITE_API_BASE_URL` trong `.env.local`
- Kiểm tra CORS settings trong backend

### Lỗi translations
- Đảm bảo files trong `public/locales/` tồn tại
- Kiểm tra browser console để xem key nào bị thiếu

