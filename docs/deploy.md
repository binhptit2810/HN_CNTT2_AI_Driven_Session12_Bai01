# Hướng dẫn triển khai (`docs/deploy.md`)

## Yêu cầu hệ thống
- **Node.js >= 22.13.0** (ứng dụng sử dụng module `node:sqlite` tích hợp sẵn).
- **npm** đi kèm Node.js.
- Không cần dịch vụ cơ sở dữ liệu ngoài; dữ liệu lưu tại `server/data.db` (hoặc đường dẫn cấu hình qua biến môi trường `DB_PATH`).

## Các biến môi trường
| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `5191` | Cổng HTTP cho máy chủ Node.js |
| `DB_PATH` | `server/data.db` | Đường dẫn tệp SQLite lưu phòng họp và lịch đặt |
| `APP_NOW` | *(không đặt)* | Chỉ dùng cho kiểm thử tự động để cố định thời gian hiện tại |

## Quy trình build và chạy sản phẩm (Production)
1. Cài đặt phụ thuộc:
   ```bash
   npm ci
   ```
2. Chạy kiểm thử tự động:
   ```bash
   npm test
   ```
3. Build giao diện tĩnh ra thư mục `dist/`:
   ```bash
   npm run build
   ```
4. Khởi động máy chủ phục vụ cả API (`/api/*`) và giao diện (`dist/`):
   ```bash
   npm start
   ```
5. Kiểm tra sức khỏe dịch vụ:
   - `GET http://localhost:5191/api/health` trả về `{"ok":true}`.

## Lưu ý khi đưa lên máy chủ / PaaS (Render, Railway, Fly.io, VPS)
- Đảm bảo môi trường chạy dùng **Node.js 22.13 trở lên**.
- Lệnh build: `npm ci && npm run build`.
- Lệnh start: `npm start`.
- Nếu chạy trên nền tảng có filesystem tạm thời (ephemeral), cần gắn ổ đĩa bền vững (persistent volume) cho `DB_PATH` để không mất `data.db` khi khởi động lại.
