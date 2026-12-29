# Đặc tả tiêu chí nghiệm thu: Quy tắc từ chối khi hủy lịch (`cancel-booking-rules`)

## Bối cảnh
Bản `v0.1` đã cho phép hủy lịch (chuyển `status` sang `'cancelled'`, không xóa dòng). Tuy nhiên, API hủy lịch hiện chưa kiểm tra các điều kiện từ chối:
1. Hủy lại một lịch đã ở trạng thái `Đã hủy` vẫn trả về `200 OK`.
2. Hủy một lịch có thời gian bắt đầu đã trôi qua (`date` + `start_time` <= hiện tại) vẫn cho phép hủy.

Bản `v0.2` bổ sung quy tắc từ chối khi hủy lịch mà vẫn giữ nguyên toàn bộ dữ liệu đã tạo từ `v0.1` (bảng `rooms` và `bookings` trong `server/data.db` không đổi schema, không xóa/ghi đè bản ghi cũ).

## Tiêu chí nghiệm thu

### TC1 (Từ chối): Không hủy lịch đã bắt đầu
- **Làm gì:** Trên màn hình `Lịch của tôi`, chọn một lịch đang ở trạng thái `Đã đặt` nhưng thời gian bắt đầu đã qua (ví dụ dữ liệu có sẵn từ bản 0.1: `"Họp nhóm tuần"` ngày `14/12/2026`, `09:00–10:00`), bấm `Hủy lịch` rồi bấm `Xác nhận hủy` (hoặc gọi `PATCH /api/bookings/<id>/cancel`).
- **Thấy gì:** API trả về mã `409` với thông báo tiếng Việt rõ ràng (ví dụ: `"Không thể hủy lịch đã bắt đầu"`). Trên giao diện, thông báo lỗi hiển thị rõ ràng, thẻ lịch vẫn giữ nguyên trạng thái `Đã đặt` và vẫn còn nút `Hủy lịch`.

### TC2 (Từ chối): Không hủy lịch đã hủy
- **Làm gì:** Gọi API `PATCH /api/bookings/<id>/cancel` đối với một lịch đang có `status = 'cancelled'` (ví dụ lịch vừa hủy thành công ở bước trước). Trên giao diện, kiểm tra thẻ lịch đã hủy.
- **Thấy gì:** API trả về mã `409` với thông báo tiếng Việt (ví dụ: `"Lịch này đã được hủy trước đó"`). Trên giao diện, thẻ `Đã hủy` không hiển thị nút `Hủy lịch` và trạng thái vẫn là `Đã hủy` sau khi tải lại trang.

### TC3 (Hợp lệ): Vẫn hủy được lịch chưa bắt đầu và mở lại khung giờ
- **Làm gì:** Tạo một lịch mới trong tương lai (ví dụ ngày `30/12/2099`, `09:00–10:00` tại `Phòng Sen`), sau đó vào `Lịch của tôi`, bấm `Hủy lịch` -> `Xác nhận hủy`.
- **Thấy gì:** API trả về `200`, thẻ lịch chuyển sang trạng thái `Đã hủy` (không bị xóa dòng, tải lại trang vẫn còn). Sang màn hình `Phòng họp`, lọc ngày `30/12/2099`, `Phòng Sen` hiển thị `Còn trống cả ngày` và có thể đặt lại khung giờ `09:00–10:00`.

### TC4 (Chuỗi lặp & Dữ liệu 0.1): Hủy "các buổi còn lại" không hủy các buổi đã bắt đầu hoặc đã hủy; dữ liệu 0.1 giữ nguyên
- **Làm gì:**
  1. Tạo chuỗi lặp 2 tuần trong tương lai, bấm `Hủy lịch` ở buổi đầu -> chọn `Hủy các buổi còn lại`.
  2. Kiểm tra danh sách lịch từ bản `0.1` (`Họp nhóm tuần`, `Demo cho khách`, `Phỏng vấn`).
- **Thấy gì:**
  1. Cả 2 buổi tương lai chuyển sang `Đã hủy`. Nếu gọi `Hủy các buổi còn lại` trên một buổi đã bắt đầu, hệ thống từ chối (`409`).
  2. Toàn bộ lịch tạo từ bản `0.1` vẫn hiển thị đầy đủ trên `Lịch của tôi` và `Phòng họp` với đúng phòng, ngày `DD/MM/YYYY` và giờ.
