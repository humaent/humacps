# Huma Cosplay Shop

Trang giới thiệu và cho thuê cosplay (HTML, CSS, JS thuần, chạy được trên GitHub Pages).

## Cấu trúc
- `index.html`, `style.css`, `app.js`: giao diện và chức năng
- `data.json`: toàn bộ sản phẩm, nhóm, giá và luật thuê đồ
- `images/`: ảnh banner và ảnh sản phẩm

## Đưa lên GitHub Pages
1. Chép toàn bộ file trong thư mục này vào kho `humaent/humacps` rồi commit và push.
2. Vào Settings > Pages > Source: chọn "Deploy from a branch", nhánh `main`, thư mục `/ (root)`.
3. Sau vài phút trang chạy tại https://humaent.github.io/humacps/

Lưu ý: trang đọc `data.json` bằng fetch nên cần mở qua GitHub Pages hoặc một máy chủ web, không mở trực tiếp file `index.html` từ ổ đĩa.

## Cập nhật sản phẩm (lưu thẳng lên GitHub)
1. Cuối trang bấm "Quản trị", đăng nhập, bấm "Chế độ quản lý".
2. Thêm, sửa, xóa sản phẩm, đổi ảnh, kéo chỉnh vị trí ảnh, quản lý nhóm, sửa luật thuê. Mọi thay đổi chỉ xem tạm cho đến khi bấm "Lưu lên GitHub".
3. Bấm "Lưu lên GitHub". Lần đầu trang hỏi token:
   - GitHub > Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token.
   - Repository access: chỉ chọn kho `humacps`. Permissions > Contents: Read and write.
   - Dán token vào trang. Token chỉ lưu trong tab đang mở, đóng tab hoặc đăng xuất là mất.
4. Sau 1 đến 2 phút GitHub Pages cập nhật trang công khai.

Có thể sửa tay `data.json` trực tiếp trên github.com. Đường dẫn ảnh dạng `images/ten-file.jpg`; vị trí ảnh là `fx`, `fy` (0-100) và `z` (phóng to, 1-3).

## Về mật khẩu quản trị
Màn hình đăng nhập chỉ ẩn công cụ với khách, không phải bảo mật thật (trang tĩnh, ai cũng xem được mã nguồn). Việc lưu thật sự cần token có quyền ghi vào kho, nên người không có token không sửa được trang công khai.

## Feedback khách thuê
- Nút "Feedback khách thuê" ở đầu trang mở thẻ riêng (địa chỉ `#feedback`) với bộ lọc theo nhóm, bấm ảnh để xem lớn.
- Quản lý: vào chế độ quản lý, mở thẻ Feedback, bấm "+ Thêm ảnh feedback" (chọn nhiều ảnh, chọn nhóm, ghi chú), sau đó "Lưu lên GitHub". Ảnh nằm trong `images/feedback/`, dữ liệu nằm trong `data.json` (mục `fb`).
- Nhóm dùng chung với sản phẩm: đổi tên hoặc thứ tự nhóm sẽ đổi theo ở cả hai thẻ, nhóm đang có sản phẩm hoặc feedback thì không xóa được.
- Xóa ảnh feedback chỉ gỡ khỏi trang, file ảnh cũ vẫn nằm trong kho, bạn có thể xóa tay trong `images/feedback/` để dọn.
