# Funnel Template Gallery — Handoff

> File này để bàn giao ngữ cảnh sang session mới. Mở session Claude Code trong thư mục
> project và bảo "đọc funnel-gallery/CLAUDE.md và làm tiếp X" là nắm được toàn bộ.

## 1. Dự án là gì

Một trang web tĩnh (thư viện) trưng bày **section/funnel mẫu** dưới dạng ảnh. Mỗi mẫu có
2 nút **copy prompt** để dán vào công cụ AI dựng landing page.

- **Công cụ AI đích:** **GoHighLevel AI Studio** (prompt viết tối ưu cho công cụ này).
- **Mục tiêu:** chọn section → copy prompt → dán vào GHL để tạo landing tương tự.
- Chạy được cả **local** (mở file) lẫn **deploy online** (site tĩnh thuần).

## 2. Hai phiên bản giao diện (dùng CHUNG dữ liệu + ảnh)

| Bản | File | Phong cách |
|---|---|---|
| **Brand** | `index.html` + `assets/style.css` + `assets/app.js` | Theo design system Leandigi: nền sáng, header đen, CTA vàng `#FFBC01`, bo góc **0px**, font **Roboto**. |
| **Studio** | `pro.html` + `assets/pro.css` + `assets/pro.js` | Trắng–đen editorial hiện đại: font **Space Grotesk + Inter**, nhãn mono, card đánh số, điểm nhấn vàng `#FFCE00`. |

Design system Leandigi tham chiếu tại: `../Leandigi brand/leandigi.vn-DESIGN.md`.

## 3. Cấu trúc thư mục

```
funnel-gallery/
├── index.html / pro.html      ← 2 trang (Brand / Studio)
├── assets/
│   ├── style.css, app.js      ← Brand
│   └── pro.css, pro.js        ← Studio
├── data/templates.js          ← DỮ LIỆU DUY NHẤT (cả 2 bản đọc file này)
└── images/
    ├── thumbs/                ← ảnh nén ~900px (hiển thị lưới), <slug>.jpg
    └── full/                  ← ảnh gốc (lightbox), <slug>.<ext>
```

Ảnh mẫu **gốc** nằm ở `../Template Funnel/` — **giữ nguyên**, chỉ copy sang `images/`.
Xem thêm quy trình nạp ở mục 4b.

## 4. Mô hình dữ liệu — `data/templates.js`

Hai mảng toàn cục:

```js
const COLLECTIONS = [ { id, kind, name, theme, desc }, ... ];   // nhóm (= tab lọc). kind:"funnel" → phần Funnel; không có kind → Section mẫu
const TEMPLATES   = [ {
  id, collection,          // collection = COLLECTIONS[].id
  section,                 // nhãn ngắn (Hero, Pain, Offer...)
  title,
  img,  full,              // đường dẫn thumb / ảnh gốc
  promptStructure,         // prompt "Cấu trúc": có placeholder [ ] + để trống màu brand
  promptExact,             // prompt "Bản sao": clone y hệt (đủ nội dung, màu, layout)
  pages,                   // TUỲ CHỌN, funnel nhiều trang: [{ label, full }] → xem lớn dạng slide
}, ... ];
```

- **Thứ tự tab** = thứ tự trong `COLLECTIONS`. Tab "Tất cả" luôn đứng trước và là **mặc định** ở mỗi phần.
- Cả tab bar lẫn lưới card render tự động từ 2 mảng này.

### Cách thêm template mới (không cần sửa code)
1. Bỏ ảnh vào `images/thumbs/<slug>.jpg` và `images/full/<slug>.<ext>`
   (nén thumb: `sips -s format jpeg -Z 900 "nguồn.jpg" --out "images/thumbs/<slug>.jpg"`).
2. Thêm 1 object vào `TEMPLATES` (copy 1 khối có sẵn, đổi `img/full/prompt...`).
3. Nhóm mới thì thêm 1 object vào `COLLECTIONS`.

## 4b. Quy trình NẠP template mới từ `../Template Funnel/`

Thư mục nguồn dùng mô hình inbox:
```
../Template Funnel/
├── _inbox/        ← template MỚI (chưa nạp). Xem ../Template Funnel/_inbox/README.md
│   └── <ten-nhom>/ 01-hero.jpg, 02-pain.jpg, ..., notes.txt
└── _imported/     ← ảnh nguồn ĐÃ nạp (lưu trữ): hero, lead01, expert1, checkout, lead-magnet
```
Khi user bảo "nạp template mới":
1. Đọc từng thư mục trong `_inbox/`. Tên thư mục = **nhóm** (trùng nhóm cũ → thêm vào; lạ → tạo
   collection mới). Tên file `<số>-<loại>.jpg` = thứ tự + loại section. Đọc `notes.txt` nếu có
   (ngành/brand/màu/ngôn ngữ) để viết prompt chính xác.
2. Xem ảnh → tạo slug sạch (vd `<nhom>-<loai>` hoặc `<nhom>-N`), copy sang `images/full/`,
   nén thumb sang `images/thumbs/` (`sips -Z 900`).
3. Thêm object vào `TEMPLATES` (+ `COLLECTIONS` nếu nhóm mới), viết `promptStructure`
   (placeholder + màu brand để trống) và `promptExact` (clone chi tiết) theo văn phong mục 6.
4. Nạp xong: **chuyển thư mục đó từ `_inbox/` sang `_imported/`** để đánh dấu đã xử lý.
5. Kiểm tra trên `pro.html` (server `python3 -m http.server 8777`).

## 5. Trạng thái hiện tại (tính đến bàn giao)

- **131 template**: **26 funnel** (10 loại, id `fn-*`) + **105 section mẫu** (19 nhóm). Đã bỏ 2 tab funnel-level `lead01` và `expert1` khỏi thanh lọc; các mẫu bên trong đã được gộp vào nhóm section tương ứng.
- Phần **Funnel** = các trang chụp từ HTML LadiPage, chia 10 loại theo sheet của user. Bộ E-commerce VELIA nằm trong `fn-sale` (user yêu cầu gộp, không tách nhóm riêng). `fn-quiz` có `quiz-funnel-tam-phim` (slide 9 trang): bản TỰ CHẾ theo cấu trúc quiz funnel MadMuscles, thương hiệu/sản phẩm/giá/đánh giá là hư cấu; HTML gốc + `build.py` ở `../template-preview/pinterest-remake/quiz-tam-phim/`.
- Funnel nhiều trang (vd trang đăng ký + trang xác nhận) giữ **1 thẻ** có trường `pages: [{ label, full }]`: thẻ hiện nhãn "N trang", bấm xem lớn thì lật từng trang bằng nút ‹ › hoặc phím mũi tên (`full` = ảnh trang 1). Thumbnail trên lưới: rê chuột thì trang 2 trượt vào, màn hình cảm ứng tự luân phiên: ảnh trang 2 lấy từ `images/thumbs/` cùng tên file với `full` của trang 2 (rộng 900, cắt cao ≤563), thêm mẫu nhiều trang phải tạo cả ảnh này. Prompt chia khối `=== TRANG 1`, `=== TRANG 2`. Đã có: `lead-funnel-1-optin`, `lead-funnel-2-optin`, `lead-funnel-3-optin`, `lead-funnel-5-optin`, `lead-funnel-6-fitness`, `lead-funnel-7-universal`, `lead-funnel-4-optin`, `lead-funnel-8-optin`, `application-funnel-1` (ảnh lớp học trang 2 đã làm mờ mặt trẻ em), `application-funnel-2-fitness` (trang 2 là form ứng tuyển, bước 2/3), `application-funnel-3-dai-ly-ctv`, `sale-page-funnel-3-sach` (3 bìa sách trang 2 là khung xám vì link ảnh gốc đã hỏng), `ecom-funnel-velia-sale` (4 trang: sale page, checkout, upsell, xác nhận; ảnh trang 2-3 dùng chung với `checkout-velia`, `cart-velia-upsell`), `tripwire-book-funnel` và `tripwire-funnelkits` (3 trang: sale page, upsell, thank you), `vsl-funnel-1` và `vsl-funnel-2` (4 trang: video, order, upsell, xác nhận), `vsl-funnel-4` và `vsl-funnel-5` (3 trang: video, OTO, xác nhận), `vsl-khung-men-ca-phe` (3 trang; upsell + xác nhận TỰ CHẾ, HTML gốc `vsl-khung-men-ca-phe-upsell.html`, `-xac-nhan.html` cùng thư mục với trang 1).
- `product-launch-funnel-1` là slide 7 trang (đăng ký, khảo sát, video, order, xác nhận đơn, đã đóng bán, xác nhận danh sách chờ). Câu hỏi trong ô khảo sát là TỰ ĐIỀN (file gốc nhúng quiz Outgrow trống); trang đóng bán đã giãn 2 dòng tiêu đề bị đè nhau trong file gốc.
- `auto-webinar-funnel-1` là slide 4 trang (đăng ký, phát sóng, order, thank you). Khối ưu đãi ở trang phát sóng trong file gốc chỉ hiện sau 100 giây; ảnh mẫu đã cho hiện sẵn.
- `challenge-funnel-5-ngay` là slide 6 trang (đăng ký, ngày 1 đến ngày 5). Video trong file gốc tự chạy nên ảnh chụp dùng ảnh bìa + nút play.
- `vsl-khung-men-ca-phe` là trang TỰ DỰNG lại từ cấu trúc mẫu Pinterest (cột Note của sheet), đổi sản phẩm + nội dung + giao diện; ảnh từ Unsplash. File HTML gốc ở `../template-preview/pinterest-remake/`.
- Tab Webinar (theo yêu cầu người dùng; webinar 1/2 theo tên file người dùng lưu): `webinar-dang-ky-navy-do` (webinar 1) dùng NGUYÊN ảnh mẫu gốc Landingi tiếng Anh. `webinar-mastermind-san-khau` (webinar 2) dựng lại sát mẫu Mastermind nền đen xanh tím, chữ tiếng Việt, đổi tên thương hiệu và toàn bộ ảnh người (Unsplash); HTML gốc `../template-preview/pinterest-remake/webinar-mastermind-tieng-viet.html`. Cả 2 là slide 4 trang (đăng ký, xác nhận, phát replay, checkout); 3 trang sau TỰ CHẾ, HTML gốc cùng thư mục: `webinar-1-*.html`, `webinar-2-*.html`.
- `lead01-fullpage`, `expert1-sale` (nhóm `story`), `faq-mindvalley` (nhóm `faq`) là mẫu có từ trước nên nằm ở Section mẫu.
- Các nhóm Section mẫu: `herolib` → `checkout` → `leadmagnet` → `problem` → `story` → `usp` → `compare` → `prooftrust` →
  `feedback` → `expertsec` → `pricing` → `guarantee` → `faq` → `cta` → `webinar` →
  `quiz` → `popup` → `cart` → `footer`.
- Đợt nạp mới (77 ảnh) tổ chức theo LOẠI section trên nhiều brand thực chiến
  (Grüns, IM8, Primal Queen, Hormozi, Mindvalley, King Kong, Mama Bear, MadMuscle,
  Sell Like Crazy, Cole Gordon, Grounding Well…). Khi trùng loại đã có → gộp vào nhóm cũ:
  Hero section → `herolib` (nay 19 template), Checkout → `checkout` (nay 3).
- Prompt "Bản sao" GIỮ NGUYÊN tên brand gốc (theo yêu cầu user) để clone chính xác.
- Lưu ý ext: vài `full` là `.png` (checkout-hormozi, quiz-madmuscle, lead01-fullpage);
  thumb luôn `.jpg`.

## 6. Các quyết định đã chốt (giữ nguyên trừ khi được yêu cầu đổi)

- **Trang chia 2 phần** (`.zone`): Funnel rồi Section mẫu, mỗi phần có bộ lọc + ô tìm RIÊNG (`setupZone` trong `app.js` + `pro.js`). Tab "Tất cả" đứng đầu mỗi phần, nằm trong JS.
  Trên cùng là khối tiêu đề "Funnel & Section mẫu" (user yêu cầu GIỮ, không bỏ). Trong mỗi phần, "Tất cả" là 1 lưới liền không chia mục con. Tên nhóm + nút copy cả nhóm
  chỉ hiện khi chọn 1 nhóm; phần Funnel không có nút này vì các mẫu là trang thay thế nhau.
- Sửa JS/CSS/data thì tăng `?v=` trong `index.html` + `pro.html` để người xem không bị cache bản cũ.
- **Prompt 2 kiểu:** `Cấu trúc` (placeholder + màu brand để trống) và `Bản sao` (clone chi tiết).
  Prompt viết tiếng Việt, tối ưu GoHighLevel AI Studio, giữ nguyên chữ gốc trong ảnh mẫu.
- **Chỉ riêng bản Studio (`pro.*`):** lưới **4 cột** (giảm dần 3/2/1), toàn bộ header +
  thanh lọc + lưới căn **cùng max-width `1440px`** (biến `--maxw`), nút copy có **icon copy** (SVG).
- Bản **Brand** hiện vẫn lưới cũ (3 cột, ~1200px, chưa có icon copy) — CHƯA đồng bộ các tinh
  chỉnh của Studio. Nếu cần, áp lại tương tự trong `style.css`/`app.js`.
- Nút "Copy cả nhóm" (chỉ ở Section mẫu): gộp tất cả `promptExact` của nhóm theo thứ tự.

## 7. Chạy thử

```bash
cd "funnel-gallery" && python3 -m http.server 8777
```
- Brand: http://localhost:8777/index.html
- Studio: http://localhost:8777/pro.html
- Copy dùng Clipboard API + fallback `execCommand` (chạy tốt cả file://). Nếu sửa CSS/JS mà
  chưa thấy đổi: **Cmd+Shift+R** (hard refresh) vì cache.

## 8. Ghi chú mở rộng (khi quy mô lớn)

Kiến trúc hiện đủ tốt cho **hàng trăm** ảnh nhờ: `loading="lazy"` (tab "Tất cả" render mọi card).
Nên bắt đầu tối ưu khi **1 tab > ~50 card** hoặc **tổng > ~500 template**:
- Chuyển thumbnail sang **WebP ~500px** (giảm 3–5× dung lượng).
- Thêm **phân trang / "Xem thêm"** trong tab đông card.
- Tách prompt khỏi `templates.js` (nạp theo nhóm khi bấm tab) khi file > vài MB.
