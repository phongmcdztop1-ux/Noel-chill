# Cây thông: cực quang, kho 200 mẫu trang trí & quà 3D

Tài liệu này mô tả lớp hiệu ứng và danh mục đồ trang trí của cây thông Noël
(đợt nâng cấp 25/12/2026, nhóm G trong `docs/PLAN-2026-12.md`). Toàn bộ hiệu
ứng là CSS/inline SVG/canvas thủ tục, không tải ảnh, font hay dữ liệu ngoài.

## 1. Tệp liên quan

| Tệp | Vai trò |
| --- | --- |
| `src/tree_scene.js` | Dựng cây (WebGL/Canvas2D), danh mục `TREE_ORNAMENTS` / `TREE_ORNAMENT_PACKS`, lớp `.tree-fx` (cực quang, sao, tàu, quà quanh gốc) và `createGiftPhysics` cho quà 3D |
| `tree-fx.css` | Xếp lớp các canvas tàu và đường ray, tạo cực quang, quà trang trí và quà 3D CSS; điều chỉnh chuyển động và tương phản |
| `src/tree_design.rs` | Lưu `tree-v2` (và đọc `tree-v1`), 12 bộ trang trí `ORNAMENTS`, `ornament_count` 12–60, kiểm tra giới hạn |
| `src/decor/panels.rs`, `src/decor/controls.rs` | Bước “Treo đồ trang trí”: chọn bộ và slider số món (luôn hiện với mọi bộ) |
| `src/tree/gifts.rs` | Markup 6 nút quà `#tree-gift-0..5` (44 px) và phần tranh quà 3D `#tree-gift-art-N` |
| `src/tree/scene.rs`, `src/tree/effects.rs` | Gắn cầu JS `createTreeScene`/`updateTreeScene`/`viewTreeScene`/`destroyTreeScene`, đẩy thiết kế sang scene |
| `assets/tree-bridge.js`, `assets/rust-bridge.js` | Cầu Rust ↔ `src/tree_scene.js` (`globalThis.__noelBridge`) |
| `index.html`, `sw.js` | Nạp `tree-fx.css` sau `tree-card.css`; precache `./src/tree_scene.js` và các tệp cầu nối |
| `tests/tree-ornaments.mjs` | Kiểm danh mục 200 mẫu/12 bộ/29 kiểu và lớp FX trong xưởng lẫn phòng |
| `tests/tree-gifts.mjs`, `tests/tree-render.mjs`, `tests/tree-card.mjs` | Vị trí/vùng chạm quà, dựng WebGL/Canvas2D, card cây thông |

## 2. Danh mục đồ trang trí: 12 bộ · 29 kiểu · 200 mẫu

- `TREE_ORNAMENTS` (mảng đóng băng, 200 phần tử, id `orn-000` … `orn-199`,
  tên không trùng) nằm trong `src/tree_scene.js`. Mỗi mục có
  `{ id, name, pack, kind, color, accent, size, variant }`.
- 29 kiểu mô hình thủ tục (`kind`): `bauble`, `teardrop`, `finial`, `star`,
  `snowflake`, `bell`, `candycane`, `giftbox`, `heart`, `crescent`, `mushroom`,
  `acorn`, `pinecone`, `penguin`, `owl`, `fox`, `bear`, `reindeer`, `train`,
  `drum`, `horn`, `lantern`, `candy`, `berry`, `icicle`, `gingerbread`,
  `diamond`, `snowman`, `swirl`.
- `TREE_ORNAMENT_PACKS` có 12 tên, khớp thứ tự `ORNAMENTS` trong
  `src/tree_design.rs` (7 bộ đầu giữ nguyên chỉ số đã lưu):
  `Noël cổ điển`, `Ngọc trai`, `Kẹo ngọt`, `Pha lê`, `Sao trời`, `Quả rừng`,
  `Tinh giản`, `Vườn kẹo ngọt`, `Rừng nhỏ`, `Biển băng`, `Cực quang`,
  `Kho 200 mẫu`.
- Phân bố mẫu theo bộ 0–10: `20, 18, 20, 18, 18, 20, 16, 20, 20, 16, 14`
  (tổng 200). Bộ thứ 12 trên giao diện (chỉ số 11, `pack: 11`) **“Kho 200 mẫu”**
  không có mục riêng mà trộn toàn bộ 200 mẫu theo cách xác định
  (`(i * 37 + seed) % 200`, 37 nguyên tố cùng 200 nên 60 vị trí cho 60 mẫu khác
  nhau, trải đủ 11 bộ đã tuyển).
- Giới hạn lưu: `ornaments` là chỉ số bộ 0–11 (giá trị lớn bị kẹp về 11),
  `ornament_count` 12–60 (`src/tree_design.rs`); định dạng `tree-v2` không đổi.
- Trong xưởng, slider “Số món nhỏ trên cành” (`#decor-ornament_count`) luôn
  hiển thị với mọi bộ, kể cả “Kho 200 mẫu”; mỗi lần đổi bộ, lưới 3D được dựng
  lại thật (tải lại buffer GPU) và bảng màu cực quang đổi theo.

## 3. API công khai

Xuất từ `src/tree_scene.js` (cùng các tên mà `assets/tree-bridge.js` dẫn lại):

- `TREE_ORNAMENTS`, `TREE_ORNAMENT_PACKS`, `TREE_SPECIES_COUNT`.
- `createTreeScene(canvas, roomGifts = false)` → scene `{ update, view, save, destroy, … }`.
- `updateTreeScene(scene, design, stage)`, `viewTreeScene(scene, yaw, pitch)`,
  `destroyTreeScene(scene)`, `saveTreeScene(scene)`. Tham số `pitch` được giữ
  để tương thích với cầu nối. Góc nghiêng dọc luôn bằng 0.
- `installBotanical(build, project)` — Rust truyền hàm dựng hình thực vật sang.

Trên `window` sau khi scene được tạo:

- `window.__treeCatalog = TREE_ORNAMENTS` — mảng 200 mục để kiểm thử/đối chiếu.
- Lớp FX đặt `data-theme`, `data-lights` trên `.tree-fx-back`/`.tree-fx-front`
  và biến CSS `--aurora-a..d` trên cả hai lớp lẫn host (`.tree-scene` /
  `.decor-preview`); `.tree-gifts` nhận `data-fx="on"` khi quà 3D hoạt động.

`createRailway(back, front)` được xuất riêng để kiểm thử tiếp xúc bánh và ray.
`createTreeFx` và `createGiftPhysics` là hàm nội bộ.

## 4. Kiến trúc lớp hiệu ứng (`.tree-fx`)

`createTreeFx(canvas, viewport)` tìm `.tree-drawing`, xoá lớp `.tree-fx` cũ
rồi chèn hai lớp `aria-hidden="true"`, `pointer-events: none`, không có
phần tử tương tác/focus:

- `.tree-fx-back` — **sau cây** (`z-index: 0`): khối `.tree-aurora` gồm
  `halo`, **4 dải** `ribbon` (`1..4`), **2 sóng** `wave` (`1..2`), `ground`
  (quầng sáng dưới gốc) và `.tree-stardust` gồm **14 ngôi sao** lấp lánh; kèm
  đường ray `.tree-track` và các toa ở xa `.tree-train-back`. Mặt nạ elip mờ dần
  tới trong suốt ở 98% bán kính, áp dụng sau khi làm mờ các dải sáng.
- `.tree-fx-front` — **trước cây** (`z-index: 2`): các toa ở gần `.tree-train-front` và
  `<svg class="tree-deco-gifts">` gồm **6 món quà trang trí** (túi quà, hộp
  xanh, kẹo gậy, hộp tím, hộp vàng, trống) cùng 3 tia lấp lánh.

Cả hai lớp được căn đúng khung canvas bằng `getBoundingClientRect()` mỗi khi
scene dirty/resize (lệch < 1,5 px trong test). `.tree-fx` và `.tree-fx-back` dùng
`overflow: clip` (`tree-fx.css`) để dải cực quang, hạt và tàu không đẩy trang tràn
ngang, kể cả khi người dùng phóng chữ 200% (đã kiểm bằng CDP). Bảng màu cực quang lấy từ
`theme` (các theme đặc biệt 1/3/4/7) hoặc từ `lights` (7 bảng màu), truyền qua
`fx.palette(design)`.

**Tàu đồ chơi:** `createRailway` chiếu tọa độ 3D lên Canvas2D. Hai ray đồng tâm
và 104 thanh tà vẹt được vẽ một lần. Đầu máy, toa khách, toa quà quay theo
tiếp tuyến ở từng vị trí. Tâm bánh cao hơn mặt ray đúng một bán kính, góc quay
bánh tính theo quãng đường. Mỗi toa được vẽ một lần ở lớp gần hoặc xa tùy độ
sâu. Tàu dùng chung vòng vẽ với cây. Trong phòng và xưởng, chỉ kéo ngang hoặc
nhấn ←/→ để xoay cây. Phím ↑/↓ vẫn dành cho trình duyệt.

## 5. Quà treo 3D vật lý

- **Markup (Rust, `src/tree/gifts.rs`):** mỗi món trong 6 lời chúc vẫn là một
  nút `.tree-gift` 44 px (vùng chạm và `aria-label` “Mở/Đọc lại quà N: …”
  giữ nguyên) cộng phần tranh `.gift-pivot` chứa `.gift-shadow`,
  `.gift-body` (dây treo `.gift-hang`), `.gift-rig` → `.gift-cube` (5 mặt
  `.gift-face-*` + `.gift-inside`) và nắp `.gift-lid` (4 mặt cạnh + mặt trên
  `.gift-lid-top` có nơ `.gift-bow`). Không còn số 1..6 trên badge: quà đóng
  không có badge; quà đã mở chỉ hiện dấu `★` (`aria-hidden`).
- **Vật lý (JS, `createGiftPhysics(buttons, pivots, reduced)`):**
  mô phỏng lò xo–giảm chấn cho từng quà (`angle`, `lift`, `lid` cùng vận tốc),
  nhận xung khi `pointerenter`/`focus`/`pointerdown`/`click` (nảy, nghiêng,
  bật nắp), tự lắc lư nhẹ khi đứng yên và nâng nắp lên 62° khi quà đang mở.
  JS chỉ ghi biến CSS lên `.gift-pivot` (`--gift-swing`, `--gift-lift`,
  `--gift-lid`, `--gift-lid-lift`, `--gift-turn`, `--gift-tilt`,
  `--gift-shadow`); vị trí `left/top` chiếu từ Rust không đổi nên **vùng chạm
  không bao giờ xê dịch**. Rust đặt `--gift-color`/`--gift-lid-color`.
- **Khi không có JS/WebGL:** CSS có giá trị dự phòng nên quà vẫn đứng yên
  đúng chỗ. Khi mở quà, lớp `.gift-shower` (12 hạt) và hiệu ứng tháo nơ
  (`gift-bow-pop`) vẫn chạy như cũ.
- `createGiftPhysics` trả `{ step(time), sync(), destroy() }`; `step` được gọi
  trong vòng render (bỏ qua khi canvas bị modal che), `destroy()` huỷ
  `AbortController` để gỡ toàn bộ listener.

## 6. Giảm chuyển động, máy yếu & tương phản

- `html[data-motion="reduce"]`: CSS dừng cực quang, sao và quà trang trí.
  JS dừng tàu, khói và chuyển động của quà 3D (nắp đứng ở 62° nếu đã mở).
- `@media (prefers-reduced-motion: reduce)`: khối tương đương chỉ áp dụng khi
  `html` không có `data-motion="full"` (mặc định của app là `full`/`reduce`
  theo lựa chọn người dùng).
- `[data-lite]`: dừng animation của ribbon/halo/ground/wave, sao, khói, quà
  trang trí và tàu; tàu dừng tại vị trí hiện tại, cực quang tăng blur nhẹ để
  bù việc bỏ animation; `createTreeScene` cũng giảm chi tiết hình học còn 55%.
- `prefers-contrast: more` tăng tương phản quà, tàu và hạ độ đậm của cực quang
  từ 0,52 xuống 0,28. `forced-colors: active` ẩn cực quang, sao và tia lấp lánh,
  dùng màu hệ thống cho quà treo và giữ màu vẽ trên canvas tàu.
- Scene tạm dừng vẽ khi `document.hidden`, khi canvas ra khỏi khung nhìn
  (chỉ frame xoay bị bỏ) hoặc khi bị modal che; mọi observer/listener được gỡ
  trong `destroy()`.

## 7. Kiểm thử liên quan

Lead chạy tuần tự sau khi build (xem `README.md`); tài liệu này không ghi
kết quả thay cho báo cáo kiểm thử.

- `tests/railway.mjs`: đo khoảng cách từ điểm tiếp xúc của 14 bánh đến hai
  nét ray đã chiếu lên hình, lấy mẫu mỗi 100 ms suốt một vòng chạy.
- `tests/room-originals.mjs`: đo độ sáng ở bốn mép cực quang và kiểm tra
  việc di chuyển cây cùng các món đồ trong phòng, kể cả sau khi mất mạng.
- `tests/tree-ornaments.mjs`: phần Node thuần kiểm 12 bộ, 200 mẫu, 29 kiểu,
  id/tên không trùng, phân bố bộ và bộ chỉ số 11 trộn đủ; phần CDP kiểm
  `window.__treeCatalog`, 12 radio + icon trong xưởng, slider luôn hiện, 12 bộ
  đều dựng lại lưới GPU, lớp FX (halo, 4 ribbon, 2 wave, ground, 14 sao, tàu
  sau/trước, 6 quà trang trí + 3 tia), `aria-hidden`/`pointer-events`, bảng
  màu theo theme, reduced-motion, các khung 320×568 / 390×844 / 844×390 và lớp
  FX + quà 3D trong phòng.
- `tests/tree-gifts.mjs`: vị trí quà, dây treo, vùng chạm 44 px, nắp/badge khi
  mở, hình dáng cây đã lưu.
- `tests/tree-render.mjs`, `tests/foliage.mjs`, `tests/solid-tree.mjs`,
  `tests/decor.mjs`: WebGL/Canvas2D, phục hồi context, tán/lá, lưu `tree-v2`.
- `tests/tree-card.mjs`: card cây thông (xem `docs/TREE-CARD.md`).
