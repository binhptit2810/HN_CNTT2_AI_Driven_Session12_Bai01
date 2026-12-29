# Bảng kiểm bản 0.2

Link chạy: Chạy cục bộ qua `npm start` (`http://localhost:5191`, chưa đưa lên host đám mây do môi trường không có tài khoản/CLI triển khai đám mây; xem lý do ở `README.md`).
Commit gắn tag `v0.2`: xem `git show v0.2` (cập nhật ngay ở commit phát hành).

## Đỏ rồi xanh

| Task | Test trượt lúc đỏ (tên, lý do) | Kết quả lúc xanh | `git diff` tệp test trống? |
|---|---|---|---|
| Task 1 (`red-1.txt` -> `green-1.txt`) | `từ chối hủy lịch đã ở trạng thái đã hủy (single)` và `từ chối hủy chuỗi lặp khi buổi được chọn đã ở trạng thái đã hủy (following)` — đều trượt vì API trả `200` thay vì `409`. | 10/10 tests qua (`green-1.txt`). | Có (`git diff tests/` trống khi chạy Task 1 xanh). |
| Task 2 (`red-2.txt` -> `green-2.txt`) | `từ chối hủy lịch đã bắt đầu (quá giờ bắt đầu)`, `từ chối hủy lịch đúng tại thời điểm bắt đầu`, `từ chối hủy các buổi còn lại nếu buổi đang chọn đã bắt đầu` — đều trượt vì API trả `200` thay vì `409`. (Test hồi quy `cho phép hủy lịch chưa bắt đầu` xanh sẵn từ v0.1). | 14/14 tests qua (`green-2.txt`, sau khi sửa trùng phòng ở test 12 sang `roomId: 2`). | Có khi sửa `server/index.js`; sau đó sửa riêng test 12 ở commit `711b913`. |

## Thử bỏ quy tắc

| Quy tắc tạm bỏ | Test nào trượt | Đã khôi phục? |
|---|---|---|
| Bỏ kiểm tra `hasBookingStarted(existing)` trong `server/index.js` (`docs/evidence/mutation-test.txt`) | 3 test trượt (`200 !== 409`): `từ chối hủy lịch đã bắt đầu (quá giờ bắt đầu)`, `từ chối hủy lịch đúng tại thời điểm bắt đầu`, `từ chối hủy các buổi còn lại nếu buổi đang chọn đã bắt đầu`. | Đã khôi phục bằng `git restore server/index.js`; chạy lại `npm test` qua 14/14. |

## Thử trên trình duyệt

| Tiêu chí | Ở máy (`http://localhost:5191`) | Trên mạng |
|---|---|---|
| TC1: Từ chối hủy lịch đã bắt đầu | Đạt — Bấm `Hủy lịch` -> `Xác nhận hủy` ở `"Họp nhóm tuần"` (`14/12/2026`): API trả `409`, modal đóng, hiện lỗi `"Không thể hủy lịch đã bắt đầu"`, thẻ giữ `Đã đặt` và nút `Hủy lịch`. | Chưa có bản trên mạng (chạy cục bộ bằng `npm start`). |
| TC2: Từ chối hủy lịch đã hủy | Đạt — Thẻ `Đã hủy` không hiện nút `Hủy lịch`; gọi `PATCH /api/bookings/5/cancel` với `{"scope":"single"}` trả `409` `{"error":"Lịch này đã được hủy trước đó"}`. | Chưa có bản trên mạng. |
| TC3: Hủy lịch chưa bắt đầu & mở lại khung giờ | Đạt — Đặt `"Kiểm thử trình duyệt"` ngày `30/12/2099` (`09:00–10:00`), hủy thành `Đã hủy`, tải lại trang vẫn còn `Đã hủy`; sang `Phòng họp` lọc `30/12/2099` thấy `Phòng Sen` hiển thị `Còn trống cả ngày`. | Chưa có bản trên mạng. |
| TC4 & Dữ liệu 0.1 | Đạt — Các lịch tạo sẵn từ bản 0.1 (`Họp nhóm tuần`, `Demo cho khách`) hiển thị đầy đủ, đúng định dạng `DD/MM/YYYY · HH:MM–HH:MM`. | Chưa có bản trên mạng. |

## Dữ liệu từ bản 0.1

- Schema SQLite trong `server/db.js` (`rooms`, `bookings`) giữ nguyên, không xóa hay di chuyển dữ liệu.
- Kiểm tra trên trình duyệt tại `Lịch của tôi` thấy đầy đủ dữ liệu mẫu từ bản 0.1 (`Họp nhóm tuần` 14/12/2026, `Demo cho khách` 15/12/2026) và có thể tương tác bình thường.

## Cách quay lại bản 0.1

1. Khôi phục mã nguồn về tag `v0.1`:
   ```bash
   git checkout v0.1
   ```
2. Cài đặt lại dependencies (nếu cần), build lại frontend và khởi động máy chủ:
   ```bash
   npm ci
   npm run build
   npm start
   ```
3. Cơ sở dữ liệu `server/data.db` dùng chung schema nên không cần rollback dữ liệu.
