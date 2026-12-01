# Rubic Ask

Ứng dụng web hướng dẫn giải Rubik 3×3 từ ảnh 6 mặt, kèm animation 3D từng bước.

Vietnamese web app: capture / upload six cube faces → client-side color detection with manual correction → solve → animated 3D turn-by-turn guidance.

## Stack

- Vite + React + TypeScript
- Three.js via `@react-three/fiber` + `@react-three/drei`
- Solver: [cubejs](https://github.com/ldez/cubejs) (Kociemba two-phase), fully client-side
- Western color scheme: white↔yellow, red↔orange, blue↔green

## Chạy local / Run locally

```bash
npm install
npm run dev
```

Build production:

```bash
npm run build
npm run preview
```

Mở trình duyệt tại URL Vite in ra (thường `http://localhost:5173`).

## Deploy

GitHub Pages (Actions): https://tqninh.github.io/rubic-ask/

`vite.config.ts` sets `base: '/rubic-ask/'` for that path.

## Luồng sử dụng

1. **Chụp / tải** đủ 6 mặt U, R, F, D, L, B theo gợi ý định hướng.
2. **Kiểm tra lưới 3×3** — chạm ô để sửa màu nếu nhận diện sai.
3. **Giải** — xem khối 3D, dùng Trước / Tiếp / Phát, theo ký hiệu `F`, `R'`, `U2`…

Nút **Thử demo xáo** tạo khối xáo ngẫu nhiên để xem animation mà không cần ảnh.

## Giới hạn nhận diện màu (MVP)

- Lấy mẫu vùng trung tâm từng ô; không dùng ML / segmentation.
- Dễ nhầm **đỏ ↔ cam**, **trắng ↔ vàng nhạt** khi thiếu sáng hoặc phản chiếu mạnh.
- Ảnh lệch góc / bóng tay / nền loè có thể làm sai cả hàng.
- **Luôn chỉnh tay** trước khi giải — bước này là một phần của flow.

## Cấu trúc thư mục

```
src/
  components/   FaceCapture, ColorEditor, CubeScene, SolutionControls
  lib/          colorDetect, validate, solve, cubieColors, facelet
  types/        cube domain types
```

## License

MIT (ứng dụng); `cubejs` theo license riêng của thư viện.
