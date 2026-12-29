# Kế hoạch phát triển theo TDD: Quy tắc từ chối khi hủy lịch (`cancel-booking-rules`)

## Nguyên tắc giữ dữ liệu bản 0.1
- Không thay đổi cấu trúc bảng `rooms` và `bookings` trong `server/db.js`.
- Không chạy lệnh xóa/reset `server/data.db`; các lịch đặt từ bản `0.1` (`14/12/2026`, `15/12/2026`, ...) vẫn được đọc và hiển thị bình thường.
- Hỗ trợ biến môi trường `APP_NOW` (tùy chọn, định dạng ISO `YYYY-MM-DDTHH:mm` hoặc ISO string) trong `server/index.js` để test tự động kiểm soát mốc thời gian hiện tại một cách ổn định; khi chạy thật không đặt `APP_NOW` thì dùng thời gian thực `new Date()`.

---

## Task 1: Từ chối hủy lịch đã ở trạng thái `cancelled` (TC2)
- **Test cần viết (`tests/cancel-rules.test.js`):**
  1. Hủy một lịch đang `booked` thành công (`200`), sau đó gọi `PATCH /api/bookings/:id/cancel` lần nữa với `scope: 'single'` -> phải trả về `409` và thông báo chứa `"đã được hủy"`.
  2. Với lịch thuộc chuỗi lặp đã ở trạng thái `cancelled`, gọi `PATCH /api/bookings/:id/cancel` với `scope: 'following'` -> phải trả về `409`.
- **Code dự kiến (`server/index.js`):**
  - Kiểm tra `existing.status === 'cancelled'` ngay sau khi kiểm tra tồn tại bản ghi; nếu đúng thì trả `409` với `{error: 'Lịch này đã được hủy trước đó'}`.
- **Cách kiểm trên trình duyệt:**
  - Hủy một lịch tương lai trên `Lịch của tôi` -> nút `Hủy lịch` biến mất, thẻ hiển thị `Đã hủy`. Gọi API `PATCH /api/bookings/<id>/cancel` qua DevTools/fetch -> nhận `409`.

## Task 2: Từ chối hủy lịch đã bắt đầu (TC1, TC3, TC4)
- **Test cần viết (`tests/cancel-rules.test.js`):**
  1. Khởi tạo server test với mốc thời gian giả lập (ví dụ `APP_NOW=2026-12-14T09:00:00`), đặt/kiểm tra lịch có `date: '2026-12-14', startTime: '09:00'` (đúng giờ bắt đầu) và lịch `'2026-12-14', '08:00'` (đã qua) -> gọi hủy trả về `409` và thông báo `"Không thể hủy lịch đã bắt đầu"`, trạng thái trong DB vẫn là `'booked'`.
  2. Lịch trong tương lai (`startTime` sau `APP_NOW`, ví dụ `'2026-12-14', '10:00'`) -> hủy thành công `200`.
  3. Chuỗi lặp có buổi đầu đã bắt đầu (`2026-12-14 08:00`) -> gọi hủy với `scope: 'following'` trên buổi đã bắt đầu bị từ chối `409`, các buổi chưa bắt đầu vẫn giữ `'booked'`.
- **Code dự kiến (`server/index.js`):**
  - Viết helper `hasBookingStarted(booking, now)` so sánh `booking.date` + `booking.startTime` theo giờ địa phương với `now` (`process.env.APP_NOW ? new Date(process.env.APP_NOW) : new Date()`).
  - Nếu `hasBookingStarted(existing, now)` đúng -> trả `409` với `{error: 'Không thể hủy lịch đã bắt đầu'}`.
- **Cách kiểm trên trình duyệt:**
  - Trên `Lịch của tôi`, bấm `Hủy lịch` -> `Xác nhận hủy` ở lịch cũ từ bản `0.1` (`14/12/2026 09:00–10:00`) -> thấy báo lỗi `"Không thể hủy lịch đã bắt đầu"`, trạng thái vẫn là `Đã đặt`.
  - Tạo lịch mới ngày tương lai -> bấm `Hủy lịch` -> `Xác nhận hủy` -> hủy thành công, sang `Phòng họp` thấy khung giờ trống.

## Task 3: Hiển thị lỗi từ chối rõ ràng trên giao diện `Lịch của tôi` (TC1)
- **Test cần viết (`tests/cancel-rules.test.js` hoặc kiểm tra UI/API):**
  - Bổ sung test kiểm tra phản hồi JSON lỗi `409` có trường `error` tiếng Việt có nghĩa để UI hiển thị trực tiếp, và kiểm tra `GET /api/bookings` vẫn giữ nguyên danh sách lịch sau khi bị từ chối.
- **Code dự kiến (`src/MyBookingsView.jsx`, `src/styles.css`):**
  - Khi `handleConfirmCancel` nhận phản hồi lỗi (`!response.ok`), đóng modal xác nhận (`setConfirmTarget(null)`) và hiển thị thông báo lỗi `error` nổi bật ở đầu màn hình `Lịch của tôi` (hoặc hiển thị ngay trong modal để người dùng thấy rõ lý do từ chối trước khi đóng).
  - Giữ nguyên thẻ ở trạng thái `Đã đặt` khi bị từ chối.
- **Cách kiểm trên trình duyệt:**
  - Bấm `Hủy lịch` -> `Xác nhận hủy` trên lịch đã bắt đầu: thấy thông báo lỗi tiếng Việt rõ ràng, bấm đóng/quay lại thấy lịch vẫn `Đã đặt`.
