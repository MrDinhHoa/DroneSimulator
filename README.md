# Drone 3D Studio

Trình mô phỏng quadcopter trên trình duyệt, tham khảo giao diện và quy ước lái của [RobotAIMini](https://github.com/MrDinhHoa/RobotAIMini). Mô hình Three.js dùng điều khiển vận tốc có quán tính và giữ độ cao tự động. Giới hạn sân 90 × 90 m, độ cao 20 m, tốc độ ngang 5 m/s. Đây là mô phỏng đơn giản, chưa tính khí động học từng động cơ.

## Chạy trên máy tính

Dùng Node.js 22.12+ hoặc 24, chạy trong thư mục dự án.

```sh
npm ci
npm run dev
```

Mở http://localhost:5173 bằng Chrome hoặc Edge có WebGL 2. Khi triển khai lên máy chủ khác, dùng HTTPS để trình duyệt cho phép Gamepad API. Dùng Xbox 360 có dây qua USB hoặc bản không dây qua đầu thu Xbox 360 tương thích. Khi trang đang được chọn, nhấn Y để nhận tay cầm và chuyển sang góc sau drone. Kiểm tra trạng thái kết nối rồi nhấn A.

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

Địa chỉ dự kiến sau khi xuất bản là https://mrdinhhoa.github.io/DroneSimulator/.

Trong **Settings → Pages → Build and deployment**, chọn **GitHub Actions**. Mỗi lần đẩy lên `main`, workflow `.github/workflows/pages.yml` sẽ cài thư viện, chạy kiểm thử, dựng trang và triển khai thư mục `dist`. Để chạy lại sau khi bật Pages, vào **Actions → Build và đưa lên web → Run workflow** và chọn `main`.
