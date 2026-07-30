# Mingtian Laoshi Demo

Website demo hỗ trợ trung tâm dạy tiếng Trung, chạy hoàn toàn trên trình duyệt với IndexedDB và không cần backend.

## Chạy dự án

```bash
npm install
npm run dev
```

Mở `http://localhost:3000`.

## Tài khoản demo

- Học viên: `student@demo.vn` / `123456`
- Quản trị viên: `admin@demo.vn` / `123456`

Lần đầu mở app sẽ tự seed dữ liệu. Dữ liệu được giữ qua reload. Để reset, mở DevTools > Application > IndexedDB và xóa database `Mingtian Laoshi-demo`, hoặc chạy `indexedDB.deleteDatabase('Mingtian Laoshi-demo')` trong console.

## Đã triển khai

- Landing page, đăng ký, đăng nhập giả lập, session và guard client theo role.
- Student dashboard, course detail, video demo, flashcard học/lật/đọc âm/trắc nghiệm.
- Exercise flow: tạo attempt, chọn đáp án, chấm điểm và xem chi tiết kết quả.
- Speaking demo với MediaRecorder, phát âm mẫu, điểm mô phỏng lưu vào IndexedDB.
- Hồ sơ học viên, kết quả học tập.
- Admin dashboard với biểu đồ Recharts và các trang quản lý dữ liệu, tìm kiếm, xóa, export CSV.
- Responsive layout, toast và dialog dùng chung cho tính năng chưa triển khai.

## Mô phỏng / đang phát triển

Không có AI/backend thật. Điểm luyện nói là dữ liệu mô phỏng. Upload, import, thanh toán, cloud sync, email, báo cáo nâng cao và các tính năng tích hợp ngoài đều mở dialog “Tính năng đang được xây dựng”.

## Công nghệ

Next.js App Router, TypeScript, Tailwind CSS, Dexie.js, React Hook Form/Zod dependencies, Recharts, Lucide React, Sonner, Zustand và MediaRecorder/Web Speech API.

# web_hoc_tieng_trung
