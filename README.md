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

## Cập nhật sản phẩm
Cách 1, dùng công cụ quản trị trên trang:
1. Cuối trang bấm "Quản trị", đăng nhập, bấm "Chế độ quản lý".
2. Thêm, sửa, xóa sản phẩm, đổi ảnh, quản lý nhóm, sửa luật thuê.
3. Bấm "Tải data.json". Chép file vừa tải vào kho (ghi đè `data.json`).
4. Mỗi lần chọn ảnh mới, trình duyệt tự tải về một file ảnh (đã thu nhỏ). Chép các file đó vào thư mục `images/` của kho.
5. Commit và push, vài phút sau trang cập nhật.

Cách 2, sửa tay: sửa `data.json` trực tiếp trên github.com. Đường dẫn ảnh dạng `images/ten-file.jpg`.

## Về mật khẩu quản trị
Màn hình đăng nhập chỉ ẩn công cụ với khách, không phải bảo mật thật (trang tĩnh, ai cũng xem được mã nguồn). Người duy nhất sửa được nội dung trang là người có quyền ghi vào kho GitHub.
