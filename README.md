# Việc cần làm

Ứng dụng quản lý công việc (Todo) chạy hoàn toàn trên trình duyệt, dữ liệu lưu trong localStorage.
Bài thực hành IE104.R11, MSSV 23520804.

- Stack: Vite + React 19, Vitest + Testing Library, Playwright.
- Logic thuần: `src/lib/todo.js`. Giao diện: `src/App.jsx`.
- Test: `npm test` (unit + giao diện), `npm run test:e2e` (Playwright tự build và preview).
- CI: `.github/workflows/ci.yml`, hai job `unit-and-build` và `e2e`, E2E chạy sau khi unit và build qua.
- Deploy: Vercel (production branch `main`, mỗi pull request một preview). Chưa nối repo với Vercel vì chưa có phiên đăng nhập Vercel trên máy; xem mục Phần 4 trong `docs/BAO_CAO.md`.
- Báo cáo: `docs/BAO_CAO.md`, ảnh chụp trong `docs/images/`.

## Lệnh

```bash
npm install
npm run dev        # chạy dev server
npm test           # unit + giao diện
npm run test:e2e   # E2E trên trình duyệt thật
npm run build      # build production
```