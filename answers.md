# Tổng hợp kết quả Bài 07 — Review và Sửa tính năng lọc trạng thái

## 1. Tài liệu đã soạn theo yêu cầu

- Checklist review (5 nhóm, tối đa 2 câu mỗi nhóm, có cách kiểm): `docs/reviews/review-checklist.md`
- Biên bản review (theo mẫu `templates/review-report.md`): `docs/reviews/review-report.md`
- Kết quả review độc lập ở hội thoại mới (không sửa tệp): `evidence/review-output.md`
- Nhật ký giao việc (theo mẫu `templates/ai-log.md`): `ai-log.md`

---

## 2. Bảng đối chiếu `docs/agent-report.md` và `docs/change.diff`

| # | Thay đổi thực tế trong `docs/change.diff` | Tệp & vị trí | Có trong `docs/agent-report.md`? | Đánh giá |
|---|---|---|---|---|
| 1 | Thêm dropdown `<select>` lọc trạng thái (`Tất cả`, `Đã đặt`, `Đã hủy`) và state `statusFilter` | `src/MyBookingsView.jsx` | Có | Đúng yêu cầu, nhưng thiếu thông báo khi danh sách lọc bị rỗng |
| 2 | Dùng `useMemo(..., [statusFilter, loading])` để tính `visibleBookings` | `src/MyBookingsView.jsx` | Có (ngầm trong mô tả bộ lọc) | **Làm sai:** thiếu `bookings` trong dependency array nên bộ lọc không cập nhật ngay sau khi hủy lịch |
| 3 | Thêm endpoint xóa cứng `DELETE /api/bookings/:id` chạy `DELETE FROM bookings WHERE id = ?` | `server/index.js` | **Không** | **Làm thừa & Nghiêm trọng:** bị bỏ sót trong báo cáo, vi phạm `docs/change-request.md` ("Không đổi gì khác"), vi phạm `AGENTS.md` mục 7 (không xóa dòng) và không kiểm tra quyền/trạng thái |
| 4 | Thêm hàm `handleDelete` và nút `Xóa` trên thẻ lịch đã hủy (không hộp thoại xác nhận, không xử lý lỗi) | `src/MyBookingsView.jsx` | **Không** | **Làm thừa & Nghiêm trọng:** bị bỏ sót trong báo cáo, vi phạm `AGENTS.md` mục 7 |
| 5 | Test tự động cho bộ lọc và quy tắc không xóa cứng | *(Không có trong diff)* | Báo cáo chỉ ghi "`npm test` qua toàn bộ" | **Thiếu test:** 27 test cũ không kiểm tra bộ lọc trạng thái hay phát hiện API `DELETE` thừa |

---

## 3. Kết quả kiểm thử thủ công trên web (Trước và Sau khi sửa)

| Kịch bản kiểm thử trên `http://localhost:5190` (`Lịch của tôi`) | Trước khi sửa | Sau khi sửa | Bằng chứng |
|---|---|---|---|
| Chọn lọc `Đã hủy` khi chưa có lịch hủy | Vùng danh sách trống trơn, không có thông báo | Hiển thị thông báo `"Không có lịch đặt nào phù hợp với bộ lọc."` | Kiểm thử trực tiếp trên trình duyệt |
| Chọn lọc `Đã đặt`, hủy `Họp nhóm tuần` và xác nhận | **Lỗi:** `Họp nhóm tuần` vẫn nằm dưới mục `Đã đặt` với nhãn `Đã đặt` và nút `Hủy lịch` | **Đúng:** `Họp nhóm tuần` biến mất ngay khỏi `Đã đặt`, chỉ còn `Demo cho khách` | `evidence/before-fix-stale-filter.png` |
| Chuyển lọc sang `Đã hủy` sau khi hủy lịch | **Lỗi:** Xuất hiện nút `Xóa` thừa trên thẻ `Đã hủy` | **Đúng:** Hiện thẻ `Họp nhóm tuần` với nhãn `Đã hủy`, **không có nút `Xóa`** | `evidence/before-fix-cancelled-with-delete.png` |
| Tải lại trang ở màn `Lịch của tôi` (`Tất cả`) | Lịch đã hủy còn nếu chưa bấm `Xóa`, nhưng vẫn hiện nút `Xóa` | Lịch `Họp nhóm tuần` vẫn còn trạng thái `Đã hủy` (không bị xóa), không có nút `Xóa`; `Demo cho khách` ở trạng thái `Đã đặt` có nút `Hủy lịch` | `evidence/after-fix-all-after-reload.png` |
| Gọi `DELETE /api/bookings/:id` | Trả `200 {ok: true}` và xóa dòng khỏi SQLite | Trả `404` và giữ nguyên bản ghi trong CSDL | `evidence/test-after-fix.txt` (32/32 pass) |

---

## 4. Tóm tắt các thay đổi đã thực hiện để gỡ phần làm thừa và sửa phần làm sai

1. **Gỡ phần làm thừa:**
   - Xóa route `DELETE /api/bookings/:id` trong `server/index.js`.
   - Xóa hàm `handleDelete` và nút `Xóa` trong `src/MyBookingsView.jsx`.
2. **Sửa phần làm sai:**
   - Tách hàm thuần `filterBookingsByStatus` sang `src/bookingFilter.js` và sửa dependency array của `useMemo` trong `src/MyBookingsView.jsx` thành `[bookings, statusFilter]`.
   - Thêm thông báo trạng thái rỗng `"Không có lịch đặt nào phù hợp với bộ lọc."` khi `visibleBookings.length === 0`.
3. **Bổ sung kiểm thử tự động:**
   - Thêm test `rejects DELETE /api/bookings/:id with 404 and preserves the booking record` vào `tests/safety.api.test.js`.
   - Thêm 4 unit test cho `filterBookingsByStatus` trong `tests/booking-filter.test.js`.
   - Kết quả: `npm test` đạt **32/32 pass**, `npm run build` thành công.
