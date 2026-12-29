# Changelog

## [v0.2] - 2026-12-29
### Thêm mới
- **Quy tắc từ chối khi hủy lịch (`PATCH/POST /api/bookings/:id/cancel`)**:
  - Từ chối hủy lịch đã ở trạng thái `Đã hủy` (`409 Conflict` — `"Lịch này đã được hủy trước đó"`).
  - Từ chối hủy lịch đã bắt đầu hoặc đang diễn ra (`now >= date + startTime`, `409 Conflict` — `"Không thể hủy lịch đã bắt đầu"`), áp dụng cho cả hủy đơn lẻ (`single`) và hủy chuỗi (`following`).
  - Hỗ trợ biến môi trường `APP_NOW` phục vụ kiểm thử mốc thời gian.
- **Giao diện `Lịch của tôi` (`src/MyBookingsView.jsx`)**:
  - Khi thao tác hủy lịch bị từ chối, modal xác nhận tự động đóng để hiển thị rõ thông báo lỗi tiếng Việt và giữ nguyên trạng thái `Đã đặt`.
- **Kiểm thử & Tài liệu**:
  - Bổ sung bộ test TDD `tests/cancel-rules.test.js` (nâng tổng số test lên 14/14).
  - Thêm `docs/specs/cancel-booking-rules.md`, `docs/plans/cancel-booking-rules.md`, `docs/deploy.md`, `docs/delegation-log.md` và bằng chứng kiểm thử tại `docs/evidence/`.

## [v0.1] - 2026-12-11
- Phiên bản khởi đầu (`starter-booking-app`): đặt phòng đơn lẻ, đặt lặp hằng tuần, xem danh sách phòng theo ngày, xem `Lịch của tôi` và hủy lịch bằng đổi trạng thái.
