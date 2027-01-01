# Drone 3D Studio

Trình mô phỏng quadcopter trên trình duyệt, tham khảo giao diện và quy ước lái của [RobotAIMini](https://github.com/MrDinhHoa/RobotAIMini). Mô hình Three.js dùng điều khiển vận tốc có quán tính và giữ độ cao tự động. Giới hạn sân 90 × 90 m, độ cao 20 m, tốc độ ngang 5 m/s. Đây là mô phỏng đơn giản, chưa tính khí động học từng động cơ.

## Sân tập ngoài trời

Một đơn vị trong cảnh tương ứng một mét. Từ góc Sau drone mặc định, nhấn A hoặc F để lên 1,5 m và bay thẳng qua ba cổng rộng 4 m, cao 3 m ở các mốc 10, 20 và 30 m. Nhấn Y hoặc C hai lần để nhìn qua camera FPV. Đường băng rộng 6 m, sân bóng 20 × 40 m, ô tô dài 4,4 m và nhà chứa cao 5–7 m. Vùng va chạm dùng hộp bao đơn giản. Nếu hạ cánh bị chặn, hãy di chuyển ra chỗ trống và thử lại.

## Chạy trên máy tính

Dùng Node.js 22.12+ hoặc 24, chạy trong thư mục dự án.

```sh
npm ci
npm run dev
```

Mở http://localhost:5173 bằng Chrome hoặc Edge có WebGL 2. Khi triển khai lên máy chủ khác, dùng HTTPS để trình duyệt cho phép Gamepad API. Dùng Xbox 360 có dây qua USB hoặc bản không dây qua đầu thu Xbox 360 tương thích. Khi trang đang được chọn, nhấn B để nhận tay cầm. Kiểm tra trạng thái kết nối rồi nhấn A.

| Thao tác | Xbox 360 | Bàn phím |
|---|---|---|
| Cất cánh lên 1,5 m hoặc hạ cánh tại chỗ | A | F |
| Di chuyển theo thân drone | Cần trái | WASD |
| Xoay | Cần phải ngang | Q / E |
| Nâng / hạ | Cần phải dọc | ↑ / ↓ |
| Phanh giữ vị trí | B | Space |
| Đổi góc nhìn | Y | C |

Trên màn hình cảm ứng, dùng hai cần ảo như trên tay cầm. Ở góc tự do, kéo để xoay và chụm để thu phóng. Nhấn nút đặt lại để về bãi xuất phát. Drone tự phanh khi mất kết nối tay cầm hoặc cửa sổ mất tiêu điểm.

## Kiểm tra

- `npm test` kiểm tra ánh xạ Xbox, cất và hạ cánh, phanh, hướng bay và giới hạn sân.
- `npm run build` tạo bản web tĩnh trong `dist/`. Chạy `npm run preview` để kiểm tra bản dựng.

## GitHub Pages

[Mở Drone 3D Studio](https://mrdinhhoa.github.io/DroneSimulator/)

GitHub Pages dùng thư mục gốc của nhánh `gh-pages`. Mỗi lần đẩy lên `main`, workflow kiểm thử, dựng trang, đồng bộ bản dựng lên `gh-pages` và yêu cầu GitHub Pages xuất bản. Để chạy lại, chọn **Actions → Build và đưa lên web → Run workflow → main**.

## Xưởng 3D

- [Lắp ráp](https://mrdinhhoa.github.io/DroneSimulator/?xem=build) có 9 bước. Bấm Trước, Tiếp hoặc chọn trực tiếp trong danh sách. Kéo Tách lớp để xem vị trí tương đối của từng cụm.
- [Đi dây](https://mrdinhhoa.github.io/DroneSimulator/?xem=wiring) hiển thị 23 dây gồm 12 dây pha, 4 tín hiệu điều tốc, 4 đường nguồn và 3 dây camera. Bấm vào dây để xem hai đầu, bấm lại để bỏ chọn. Dùng bộ lọc GND để xem đường mát. Có thể ẩn khung, mạch hoặc pin mà vẫn giữ đường dây.
- Trên điện thoại, dùng nút bảng bên ở đầu trang để mở danh sách. Khi vào xưởng, mô phỏng bay tạm dừng. Chọn Bay thử để tiếp tục.

Sơ đồ minh họa giả định ESC 4 trong 1 có bộ ổn áp 5 V, bộ điều khiển bay FC và camera analog. Thứ tự động cơ, chân nối và màu dây chỉ áp dụng trong mô hình. Đối chiếu tài liệu đúng phiên bản linh kiện trước khi đấu nối thật.
