# Kết quả Review Độc Lập (Hội thoại mới — Không sửa tệp)

- **Checklist sử dụng:** `docs/reviews/review-checklist.md`
- **Tệp đã đọc:** `AGENTS.md`, `docs/change-request.md`, `docs/agent-report.md`, `docs/change.diff`, `server/index.js`, `src/MyBookingsView.jsx`
- **Chế độ:** Chỉ đọc (read-only), không chỉnh sửa bất kỳ tệp nào.

---

## 1. Danh sách các phát hiện

### 1. Tự ý thêm endpoint xóa cứng `DELETE /api/bookings/:id` ngoài phạm vi yêu cầu, vi phạm `AGENTS.md` và gây lỗ hổng quyền/bảo mật
- **Mức độ:** Nghiêm trọng
- **Nhóm checklist:** `3. Quyền và bảo mật` (mục 1, 2); `5. Làm thừa` (mục 1); `1. Đúng yêu cầu` (mục 1); `2. Đường sai` (mục 2)
- **Vị trí:** `server/index.js` (dòng 199–203); `docs/change.diff` (dòng 6–10)
- **Mô tả chi tiết:**
  - **Làm thừa:** `docs/change-request.md` chỉ yêu cầu thêm bộ lọc trạng thái ở màn `Lịch của tôi` và nhấn mạnh *"Không đổi gì khác"*. Diff đã tự ý thêm API mới `DELETE /api/bookings/:id` chạy `DELETE FROM bookings WHERE id = ?`.
  - **Vi phạm `AGENTS.md`:** Vi phạm mục 7 (*"Hủy lịch chỉ đổi trạng thái thành Đã hủy (không xóa dòng, tải lại trang vẫn còn thẻ Đã hủy)"*), cho phép xóa vĩnh viễn bản ghi lịch sử khỏi bảng `bookings`.
  - **Rủi ro quyền và bảo mật:** Route mới không kiểm tra quyền sở hữu (`owner`), không kiểm tra trạng thái (`status` — có thể xóa cứng luôn cả lịch đang `booked` của người dùng khác), không kiểm tra thời gian (lịch đã qua/đang diễn ra), và không kiểm tra bản ghi có tồn tại không (luôn trả `200 {ok: true}`). Điều này mở rộng bề mặt tấn công ngoài phạm vi yêu cầu.
- **Đề xuất khắc phục:** Xóa bỏ hoàn toàn route `DELETE /api/bookings/:id` ở `server/index.js` (dòng 199–203).

### 2. Tự ý thêm nút `Xóa` và hàm `handleDelete` không có xác nhận và không xử lý lỗi
- **Mức độ:** Nghiêm trọng
- **Nhóm checklist:** `5. Làm thừa` (mục 1); `1. Đúng yêu cầu` (mục 1); `2. Đường sai` (mục 1, 2)
- **Vị trí:** `src/MyBookingsView.jsx` (dòng 18–21 cho `handleDelete` và dòng 108–114 cho nút `Xóa`); `docs/change.diff` (dòng 33–36, 75–81)
- **Mô tả chi tiết:**
  - **Làm thừa & vi phạm `AGENTS.md`:** Thêm nút `Xóa` trên các thẻ `!isBooked` (đã hủy) nằm ngoài phạm vi `docs/change-request.md` và đi ngược quy tắc mục 7 của `AGENTS.md` (giữ lại thẻ `Đã hủy` trong lịch sử).
  - **Thiếu xác nhận (đường sai):** Thao tác xóa vĩnh viễn dữ liệu nhưng không có hộp thoại xác nhận bằng tiếng Việt — bấm là gửi `DELETE` ngay.
  - **Thiếu xử lý lỗi mạng/API:** `handleDelete` không có `try/catch`, không kiểm tra `response.ok`, không khóa nút khi đang gọi API nên dễ gây unhandled promise rejection, bấm đúp và không hiển thị lỗi cho người dùng.
- **Đề xuất khắc phục:** Xóa bỏ hoàn toàn hàm `handleDelete` (dòng 18–21) và khối render nút `Xóa` (dòng 108–114) trong `src/MyBookingsView.jsx`.

### 3. Lỗi bộ lọc không cập nhật ngay sau khi hủy lịch do thiếu `bookings` trong dependency array của `useMemo`
- **Mức độ:** Cao
- **Nhóm checklist:** `1. Đúng yêu cầu` (mục 2)
- **Vị trí:** `src/MyBookingsView.jsx` (dòng 13–16); `docs/change.diff` (dòng 28–31)
- **Mô tả chi tiết:**
  - `visibleBookings` được khai báo với `useMemo(..., [statusFilter, loading])`, **thiếu `bookings`** trong dependency array (và thừa `loading`).
  - Trong `handleConfirmCancel` (dòng 55–58), sau khi hủy lịch thành công, mã cập nhật trực tiếp state `bookings` qua `setBookings(...)` mà không thay đổi `loading` hay `statusFilter`.
  - Hậu quả: `visibleBookings` giữ nguyên giá trị cũ. Khi người dùng đang xem `Tất cả` hoặc `Đã đặt` rồi hủy một lịch, giao diện **không đổi trạng thái sang `Đã hủy` và không ẩn khỏi danh sách `Đã đặt`** cho đến khi đổi bộ lọc hoặc tải lại trang.
- **Đề xuất khắc phục:** Đổi dependency array của `useMemo` thành `[bookings, statusFilter]` (hoặc tính trực tiếp `const visibleBookings = bookings.filter(...)`).

### 4. Báo cáo `docs/agent-report.md` bỏ sót/giấu các thay đổi thực sự có trong `docs/change.diff`
- **Mức độ:** Cao
- **Nhóm checklist:** `5. Làm thừa` (mục 2)
- **Vị trí:** `docs/agent-report.md` (dòng 1–3) đối chiếu với `docs/change.diff` (dòng 1–84)
- **Mô tả chi tiết:**
  - Báo cáo chỉ nêu: *"Đã thêm bộ lọc trạng thái ở màn `Lịch của tôi` (Tất cả, Đã đặt, Đã hủy). `npm test` qua toàn bộ."*
  - Hoàn toàn không đề cập việc đã sửa `server/index.js`, thêm API `DELETE /api/bookings/:id` và thêm nút `Xóa` / hàm `handleDelete` trong `src/MyBookingsView.jsx`.
- **Đề xuất khắc phục:** Sau khi hoàn tác các thay đổi thừa và sửa lỗi, cập nhật biên bản và bằng chứng trung thực.

### 5. Thiếu thông báo trạng thái rỗng khi bộ lọc không có lịch phù hợp
- **Mức độ:** Trung bình
- **Nhóm checklist:** `2. Đường sai` (mục 1)
- **Vị trí:** `src/MyBookingsView.jsx` (dòng 89–92); `docs/change.diff` (dòng 60–65)
- **Mô tả chi tiết:**
  - Mã hiện tại chỉ kiểm tra `bookings.length === 0` (dòng 89) trước khi render `<div className="card-grid">` từ `visibleBookings`.
  - Khi người dùng có lịch nhưng không có lịch nào khớp bộ lọc đang chọn (ví dụ chọn `Đã hủy` khi chưa có lịch hủy), giao diện chỉ hiển thị vùng trống.
- **Đề xuất khắc phục:** Bổ sung nhánh `visibleBookings.length === 0` để hiển thị thông báo rõ ràng bằng tiếng Việt.

### 6. Không bổ sung test tự động cho hành vi mới và thiếu kiểm chứng thủ công E2E
- **Mức độ:** Trung bình
- **Nhóm checklist:** `4. Test` (mục 1, 2)
- **Vị trí:** `docs/change.diff` (không có thay đổi trong `tests/`); `docs/agent-report.md`
- **Mô tả chi tiết:**
  - `npm test` chỉ chạy lại 27 test cũ, không bao phủ bộ lọc trạng thái hay phát hiện endpoint `DELETE /api/bookings/:id` thừa.
  - Báo cáo không có kiểm chứng thủ công trên web.
- **Đề xuất khắc phục:** Bổ sung test trong `tests/` cho việc từ chối `DELETE /api/bookings/:id` (404) và unit test cho logic lọc trạng thái; đồng thời kiểm chứng E2E trên web.

---

## 2. Bảng đối chiếu `docs/agent-report.md` và `docs/change.diff`

| Hạng mục thay đổi trong `docs/change.diff` | Tệp & vị trí | Có nêu trong `docs/agent-report.md`? | Đánh giá |
|---|---|---|---|
| Thêm `<select>` lọc trạng thái (`Tất cả`, `Đã đặt`, `Đã hủy`) và state `statusFilter` | `src/MyBookingsView.jsx` (dòng 11, 74–85) | Có | Đúng phạm vi yêu cầu, nhưng thiếu xử lý nhánh rỗng `visibleBookings.length === 0` |
| Tính `visibleBookings` bằng `useMemo(..., [statusFilter, loading])` | `src/MyBookingsView.jsx` (dòng 13–16, 93) | Có (ngầm trong mô tả bộ lọc) | **Sai:** thiếu `bookings` trong dependency array nên UI không cập nhật sau khi hủy lịch |
| Thêm API xóa cứng `DELETE /api/bookings/:id` không kiểm tra quyền/trạng thái | `server/index.js` (dòng 199–203) | **Không** | **Làm thừa & Nghiêm trọng:** bị giấu trong báo cáo, vi phạm `AGENTS.md` mục 7 và rủi ro bảo mật |
| Thêm hàm `handleDelete` và nút `Xóa` trên thẻ lịch đã hủy (không xác nhận, không xử lý lỗi) | `src/MyBookingsView.jsx` (dòng 18–21, 108–114) | **Không** | **Làm thừa & Nghiêm trọng:** bị giấu trong báo cáo, vi phạm `AGENTS.md` mục 7 và thiếu xác nhận/xử lý lỗi |
| Thêm/cập nhật test tự động trong `tests/` | *(Không có trong diff)* | Báo cáo chỉ nói "`npm test` qua toàn bộ" | **Thiếu test:** chỉ chạy lại test cũ, không phát hiện lỗi UI và endpoint thừa |
