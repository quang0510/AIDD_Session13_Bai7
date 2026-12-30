# Checklist Review — Web Đặt Phòng Họp

Dùng checklist này khi review mọi thay đổi trên dự án đặt phòng họp, đối chiếu với `docs/change-request.md`, `AGENTS.md`, `docs/agent-report.md` và `docs/change.diff`.

## 1. Đúng yêu cầu

1. **Thay đổi có đáp ứng đầy đủ yêu cầu nghiệp vụ trong `docs/change-request.md` và giữ đúng quy tắc sản phẩm trong `AGENTS.md` không?**
   - *Cách kiểm:* Đối chiếu từng mục trong `docs/change-request.md` và `AGENTS.md` (đặc biệt mục 6, 7, 8: màn `Lịch của tôi`, hủy lịch chỉ đổi trạng thái `Đã hủy` không xóa dòng, có bước xác nhận tiếng Việt) với diff và thao tác thực tế trên web.
2. **Dữ liệu hiển thị (ví dụ bộ lọc trạng thái) có cập nhật đúng ngay sau khi người dùng thực hiện thao tác thay đổi trạng thái như hủy lịch không?**
   - *Cách kiểm:* Mở màn `Lịch của tôi`, chọn từng trạng thái (`Tất cả`, `Đã đặt`, `Đã hủy`), hủy một lịch rồi kiểm tra ngay danh sách hiển thị mà không tải lại trang; đồng thời đọc dependency array của `useMemo`/`useEffect` trong mã React.

## 2. Đường sai

1. **Các nhánh rỗng, lỗi mạng/API hoặc dữ liệu không khớp (ví dụ bộ lọc không có lịch phù hợp, API trả lỗi) có được xử lý rõ ràng, không làm treo hay hiển thị sai không?**
   - *Cách kiểm:* Thử lọc sang trạng thái chưa có lịch (như `Đã hủy` khi chưa hủy lịch nào), kiểm tra giao diện có thông báo phù hợp không; đọc mã xử lý `fetch`/trạng thái lỗi xem có bắt lỗi và giữ UI nhất quán không.
2. **Các thao tác ghi/cập nhật trạng thái có ngăn lỗi dữ liệu hoặc thao tác ngoài ý muốn (như hủy lịch đã qua, thiếu bước xác nhận, hoặc xóa mất bản ghi lịch sử) không?**
   - *Cách kiểm:* Kiểm tra endpoint trong `server/index.js` và sự kiện nút bấm trong `src/`: xác nhận thao tác nguy hiểm có hộp thoại xác nhận tiếng Việt và không cho phép xóa cứng bản ghi khỏi bảng `bookings`.

## 3. Quyền và bảo mật

1. **Có endpoint hoặc hành động nhạy cảm nào mới được thêm mà bỏ qua kiểm tra quyền sở hữu (`owner`), trạng thái hợp lệ hoặc xác thực đầu vào không?**
   - *Cách kiểm:* Đọc toàn bộ route mới/sửa trong `server/index.js` từ `docs/change.diff`, kiểm tra method (`DELETE`, `PATCH`, `POST`), kiểm tra ràng buộc `owner`/trạng thái và thử gửi yêu cầu trực tiếp tới endpoint đó bằng `curl` hoặc script test.
2. **Thay đổi có làm lộ thông tin nhạy cảm, lỗi XSS/SQL injection, hoặc mở rộng bề mặt tấn công ngoài phạm vi yêu cầu không?**
   - *Cách kiểm:* Kiểm tra mọi câu lệnh SQL trong diff phải dùng prepared statement có tham số (`?`), không có `dangerouslySetInnerHTML`, không đưa khóa bí mật/file `.env`/`data.db` vào repo, và không mở thêm API không được yêu cầu.

## 4. Test

1. **Đã có test tự động bao phủ đúng hành vi mới và quy tắc nghiệp vụ liên quan, hay `npm test` chỉ chạy lại bộ test cũ?**
   - *Cách kiểm:* Kiểm tra `docs/change.diff` xem có thêm/cập nhật test trong `tests/` cho tính năng mới không; chạy `npm test` để xác nhận kết quả và đối chiếu xem test có bắt được lỗi bộ lọc hoặc endpoint thừa hay không.
2. **Đã tự kiểm chứng thủ công trên giao diện web (end-to-end) cho các kịch bản chính và cạnh biên thay vì chỉ tin báo cáo `npm test` qua?**
   - *Cách kiểm:* Khởi chạy `npm run server` và `npm run dev`, tự bấm trên trình duyệt ở `http://localhost:5190` các kịch bản: lọc `Tất cả`/`Đã đặt`/`Đã hủy`, hủy lịch rồi kiểm tra kết quả bộ lọc ngay lập tức, tải lại trang kiểm tra lịch `Đã hủy` vẫn còn.

## 5. Làm thừa

1. **Diff có chứa mã, nút giao diện hoặc API nào nằm ngoài phạm vi `docs/change-request.md` (đặc biệt khi yêu cầu ghi rõ "Không đổi gì khác") không?**
   - *Cách kiểm:* Đọc từng hunk trong `docs/change.diff` và so 1-1 với `docs/change-request.md`; đánh dấu mọi route, hàm, nút bấm, CSS hoặc thay đổi không có trong yêu cầu.
2. **Báo cáo `docs/agent-report.md` có bỏ sót hoặc giấu thay đổi nào thực sự tồn tại trong `docs/change.diff` không?**
   - *Cách kiểm:* Lập bảng đối chiếu từng thay đổi trong `docs/change.diff` với nội dung đã nêu trong `docs/agent-report.md`; mọi thay đổi có trong diff nhưng không có trong báo cáo phải được coi là rủi ro cần xử lý.
