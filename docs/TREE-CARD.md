# Card cây thông Noël

Card kỷ niệm polaroid **1080 × 1350** cho cây thông người dùng đang tạo trong
xưởng “Decor my tree”. Toàn bộ tranh được vẽ thủ tục bằng Canvas2D ngay trên
máy; không tải ảnh, font hay dữ liệu ra mạng.

## Tệp

| Tệp | Vai trò |
| --- | --- |
| `assets/tree-card.js` | Bộ vẽ card, parse thiết kế cây, tính điểm/hạng/serial, dialog, sao chép/lưu PNG |
| `tree-card.css` | Nút mở trong xưởng, dialog polaroid, hiệu ứng lật/tỏa sáng, responsive, reduced-motion/contrast/forced-colors |
| `src/decor/footer.rs` | Thêm nút `#decor-card-open` vào thanh điều hướng của xưởng |
| `tests/tree-card.mjs` | Kiểm thử CDP: mở card, 3 tông màu, sửa tiêu đề/lời nhắn, nhớ prefs, sao chép + fallback, lưu PNG, reduced-motion, 3 kích thước |
| `docs/TREE-CARD.md` | Tài liệu này |

Card chỉ đọc dữ liệu thiết kế (không sửa `src/tree_scene.js`,
`src/tree_design.rs` hay các tệp của nhóm cây thông).

## Tích hợp

- `index.html` (đã có): `<link data-trunk rel="css" href="tree-card.css">` sau
  `khe-uoc.css`, và `<script type="module" src="./assets/tree-card.js"></script>`
  trong `<head>`, cùng nhóm script mô-đun khác.
- `sw.js` (đã có): `./assets/tree-card.js` nằm trong `CORE_ASSETS`; `VERSION`
  hiện là `noel-shell-v3-2026-12-25-aurora-4`.
- Script tự gắn listener uỷ quyền cho `#decor-card-open`; không cần gọi khởi tạo.
- Khi mở, script tự tạo `<dialog id="tree-card-dialog">` trong `document.body`
  (top-layer, nằm trên dialog xưởng đang mở) và tự đóng khi bấm ×, bấm nền,
  hoặc `Escape`; focus được trả về nút mở.

## Dữ liệu & tính điểm

- Nguồn thiết kế: `#decor-tree-focus[data-design]` (chuỗi `tree-v2~…` hiện có
  của xưởng), dự phòng `localStorage['noel-tree-v1']`, cuối cùng là thiết kế mặc
  định. Bộ parse đọc các trường: shape, foliage, density, lights, light_motion,
  brightness, ornaments, ornament_count, garland, topper, base, snow, name
  (giải mã `%XX`), species, và khối `winter~theme~accents~frost~skirt` nếu có.
- `#tree-card-canvas` (1080×1350) vẽ: nền đêm + sao, tờ giấy polaroid + washi,
  tiêu đề, ngày, khung cảnh (trời, cực quang, trăng, đồi tuyết, cây nhiều tầng
  theo dáng/màu loài/mật độ, tuyết phủ, dây kim tuyến, đèn, kẹo/ngôi sao/quả
  cầu/bông tuyết, ngôi sao đỉnh), lời nhắn, số hiệu, điểm/hạng.
- `scoreTreeCard(design)` cho điểm 60–100 và hạng S/A/B/C/D (S ≥ 95, A ≥ 86,
  B ≥ 78, C ≥ 70, D < 70) theo các lựa chọn (dáng, loài, đèn, đồ trang trí,
  vòng, đỉnh, tuyết, sương, bệ, theme), kèm bảng phân rã 4 mục (Phối cây,
  Trang trí, Ánh sáng, Kỷ niệm); serial `NOEL-TREE-XXXXXX` ổn định theo chuỗi
  thiết kế + tên.
- Canvas mang dataset: `data-theme`, `data-serial`, `data-score`, `data-rank`,
  `data-shape`, `data-species`; dialog mang `data-theme`.
- Hàm thuần xuất khẩu: `parseTreeDesign(raw)`, `scoreTreeCard(design)`,
  `normalizeCardPrefs(saved, design)`, `renderTreeCard(canvas, design, prefs,
  dateLabel)`; khi có DOM còn có `window.__treeCard = { open, close, snapshot,
  parseTreeDesign, scoreTreeCard, renderTreeCard }`.

## Giao diện & hành vi

- **Mở:** nút `#decor-card-open` (≥ 44 px, `aria-haspopup="dialog"`,
  `aria-controls="tree-card-dialog"`, nhãn đầy đủ; ở màn hẹp chỉ còn biểu tượng
  ✦ nhưng vẫn giữ `aria-label`). Nút nằm trong `.decor-navigation` để không bị
  ẩn cùng `.decor-footer-note` ở mobile/landscape thấp.
- **Ba tông màu:** Cực quang (`aurora`, mặc định), Ca cao (`cocoa`), Đêm sao
  (`midnight`), chọn bằng radio `input[name="tree-card-theme"]`.
- **Trường nhập:** `#tree-card-title-input` (tối đa 40 ký tự),
  `#tree-card-note-input` (tối đa 90 ký tự). Mọi thay đổi vẽ lại canvas ngay,
  cập nhật `aria-label` canvas và dòng `#tree-card-score`.
- **Ghi nhớ:** `localStorage['noel-tree-card-v1']` lưu `{ title, note, theme }`;
  đọc/ghi đều bọc `try/catch`, storage bị chặn vẫn dùng được trong phiên.
- **Hiệu ứng mở thẻ:** lớp `.is-revealing` chạy lật thẻ 3D (`tree-card-reveal`),
  quét ánh sáng `.tree-card-sheen` và 16 hạt `.tree-card-sparkles i` tỏa ra;
  tự gỡ sau ~1,6 giây. `data-motion="reduce"` tắt hoàn toàn animation và ẩn hạt;
  `@media (prefers-reduced-motion: reduce)` cũng vậy nhưng chỉ áp dụng khi `html`
  không mang `data-motion="full"` (mặc định của app do `noel-motion-v1` quyết định).
- **Sao chép ảnh:** `#tree-card-copy` tạo PNG blob, thử
  `navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])`.
  - Thành công: “Đã sao chép ảnh card vào bộ nhớ tạm.” (`data-tone="success"`).
  - Trình duyệt chặn/không hỗ trợ: tự tải PNG `card-<tên>-noel.png` và báo
    “Trình duyệt chưa cho sao chép ảnh. Đã tải PNG để bạn dùng.”
    (`data-tone="fallback"`), không báo thành công giả.
  - Không tạo được blob: báo lỗi trung thực (`data-tone="error"`).
- **Lưu PNG:** `#tree-card-download` tạo blob và tải `card-<tên>-noel.png`
  (slug hoá tiếng Việt, tối đa 40 ký tự), báo “Đã tải ảnh card cây thông về
  máy.”; nút bị khóa + `aria-busy` trong lúc xử lý.
- **Đóng:** `#tree-card-close` (44 px), bấm ra ngoài dialog, `Escape`; trả focus
  về nút đã mở card (hoặc `#decor-card-open`).
- **Responsive:** desktop hai cột (tranh trái, điều khiển phải); ≤ 760 px một
  cột (tranh trên, form dưới, cuộn trong dialog nếu cần); landscape thấp
  (≤ 520 px) hai cột với tranh vừa chiều cao. Dialog luôn nằm trong viewport,
  không tràn ngang ở 320×568, 390×844, 844×390, 1440×900.
- **Trợ năng:** `<dialog>` có `aria-labelledby`, input có `<label>`, fieldset
  theme có legend, vùng trạng thái `role="status" aria-live="polite"`, focus
  ring `#ffd98f`, hỗ trợ `prefers-contrast: more` và `forced-colors`.

## Kiểm thử

- Chạy `tests/tree-card.mjs` sau khi build (cần static server + Trunk dist):
  mở xưởng từ phòng, bấm `#decor-card-open`, kiểm tra 1080×1350, 3 tông màu cho
  pixel khác nhau, sửa tiêu đề/lời nhắn + localStorage, đóng/mở lại nhớ prefs,
  stub clipboard thành công và bị chặn, lưu PNG, reduced-motion, 390×844 /
  844×390 / 320×568, `Escape` trả focus.
- `node --check assets/tree-card.js tests/tree-card.mjs` và
  `node tools/ds-audit.mjs` trước khi bàn giao.
