# Ứng dụng Đặt phòng họp (`v0.2`)

> **Địa chỉ bản chạy:** Chạy cục bộ bằng `npm start` tại `http://localhost:5191` (môi trường thực hành không cấu hình sẵn tài khoản/CLI deploy đám mây nên chưa đưa lên URL công khai; đã kiểm thử đầy đủ bằng `npm test`, `npm run build` và trình duyệt Chrome thật ở `http://localhost:5191`).

## Tính năng bản 0.2
- Bổ sung quy tắc từ chối khi hủy lịch:
  - Không hủy lịch đã bắt đầu (`409 Conflict`: `"Không thể hủy lịch đã bắt đầu"`).
  - Không hủy lịch đã hủy (`409 Conflict`: `"Lịch này đã được hủy trước đó"`).
- Giữ nguyên toàn bộ dữ liệu đặt phòng từ bản `v0.1`.

## Chạy nhanh (yêu cầu Node.js >= 22.13.0)
```bash
npm ci
npm test
npm run build
npm start
```
Mở trình duyệt tại `http://localhost:5191`.

## Tài liệu & Bằng chứng
- Đặc tả tiêu chí nghiệm thu: [docs/specs/cancel-booking-rules.md](docs/specs/cancel-booking-rules.md)
- Kế hoạch TDD: [docs/plans/cancel-booking-rules.md](docs/plans/cancel-booking-rules.md)
- Hướng dẫn triển khai: [docs/deploy.md](docs/deploy.md)
- Nhật ký giao việc: [docs/delegation-log.md](docs/delegation-log.md)
- Bằng chứng Đỏ / Xanh / Thử bỏ quy tắc / Bảng kiểm: `docs/evidence/`
- Lịch sử phiên bản: [CHANGELOG.md](CHANGELOG.md)
