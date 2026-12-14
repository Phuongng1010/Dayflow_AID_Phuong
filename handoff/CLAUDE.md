# handoff/ · Nội dung handoff: app chạy thật và luồng

Chỉ chứa **nội dung thật** của handoff: app chạy thật (`app/`), màn (`screens/`, mỗi màn một file) và luồng + nguồn + đối chiếu (`flows/`). Trang trưng bày (6 tab, Inspect, link `#…`, GitHub Pages) là hình thức, nằm ở `../platform/` (xem `../platform/CLAUDE.md`). Token, component ở `../design-system/`.

## Cấu trúc

| File | Chứa gì |
| --- | --- |
| `app/state.js` | State + quy tắc chuyển từ engine prototype. Không đụng DOM. Phát `log` (mã bước, chữ, khoá nguồn) và `change`. Xuất `DF.AppCore` |
| `app/view.js` | Chỉ điều phối: chọn màn nền (`pageOf`), sheet đang mở (`sheetOf`), chồng thông báo / menu / hộp thoại vào slot. Hàm thuần `DF.AppView.render(app)`, `screenCode(app)` |
| `screens/scr-xx-ten.js` · `screens/cai-dat.js` | **Mỗi màn một file** (tầng Screen): một hàm `render(app, lop)` chọn template, lấp slot bằng Snowflake / Base. Ghi vào `DF.AppScreens['SCR-xx'] = { code, ten, template, render }`. Đầu file: Template, Instance dùng, Preset |
| `screens/phu-tro.js` | Phụ trợ chung của màn: sổ `DF.AppScreens`, `DF.AppScreenKit` (dòng việc `row`, `labelsOf`, `color`, `stack`, `gap`, `tabBar`). Nạp trước các file màn |
| `screens/lop-phu.js` | Lớp phủ chồng lên mọi màn: thông báo (snackbar, toast), menu, hộp thoại. `DF.AppLayers` |
| `app/presets.js` | Trạng thái mẫu `SCR-xx / TEN` (76 preset). Xuất `DF.AppPresets` (`list`, `byKey`, `OLD_MAP`, `apply`) |
| `app/events.js` | Gắn thao tác (chạm, gõ, vuốt) vào máy. API `DF.App.mount(el, {preset})`, `DF.App.preset()`, `DF.App.presets()`, `DF.App.reset()`, `DF.App.on()`, `DF.App.OLD_MAP` |
| `app/app.css` | CSS xếp chỗ của app, tiền tố `.app-`, chỉ dùng token |
| `app/thieu-component.md` | Component design system còn thiếu, app đang dựng tạm |
| `flows/luong.js` | **Dữ liệu luồng duy nhất**: 12 luồng, 57 bước lấy từ `FLOWS_BY` của engine (mã, chữ, refs giữ nguyên). Mỗi bước có preset bắt đầu `SCR-xx / TEN`, mã ghi nhận (khớp `step` trong log), gợi ý thao tác, loại nhánh `nhanh` (`chinh` · `loi` · `rong` · `huy` · `canh-bao`, bảng `NHANH` kèm lý do; đếm ở `nhanhDem`). Kèm bản đồ màn `map` (mã, tên, TN). Xuất `DF.FLOWS` (`flows`, `steps`, `byStep`, `byFlow`, `map`, `scrName`, `scrTn`, `hashOf`, `fromHash`) |
| `flows/khac-biet-luong.md` | Khác biệt luồng giữa engine và `flow.js` cũ (đã bỏ) |
| `flows/nguon.js` | Nguồn tài liệu: `DOCS` + bảng `T` (375 khoá) chép nguyên từ engine prototype. Thêm màn → khoá (`screenKeys`, theo engine), preset → khoá (`PRESET_KEYS`). Xuất `DF.SOURCES` (`get`, `uniq`, `screenKeys`, `noticeKeys`, `presetKeys`) |
| `flows/doi-chieu.js` | `FINDINGS_BY` (lệch / thiếu / mơ hồ) và `MATCHED_BY` (khớp) chép nguyên từ engine, gộp theo TN. Xuất `DF.REVIEW` |
| `_archive/flow/` | Bản cũ: `flow.js` (74 màn vẽ tay), `flow.css`. Không nạp, không đọc |

Thứ tự nạp (sau design system): `flows/luong.js` → `flows/nguon.js` → `flows/doi-chieu.js` → `app/state.js` → `screens/phu-tro.js` → `screens/lop-phu.js` → `screens/scr-01…scr-10`, `cai-dat.js` → `app/view.js` → `presets.js` → `events.js`. Trang nạp các file này từ `../platform/index.html`.

## App

- App chạy thật, không phụ thuộc trang: mount vào phần tử nào cũng chạy (`DF.App.mount`), mỗi máy một state.
- Bước theo luồng: thao tác đúng thì `state.js` gọi `log(mã bước, chữ, khoá)`. Tab Flow của trang dựa vào log này để đánh dấu ✓.
- Bước không có log riêng (F2.3.4) nhận theo trạng thái: `KHI` trong `flows/luong.js`.
- Khoá cũ của prototype (`#loc-khong-co`…) chuyển sang preset mới qua `DF.App.OLD_MAP`.

## Nguồn và đối chiếu

- Khoá `x_…` là chỗ app tự đặt mà tài liệu chưa có (trang hiện "CHƯA CÓ").
- Thêm preset mới → thêm dòng vào `PRESET_KEYS` trong `flows/nguon.js`.
- Component mới cần truy nguồn khi chọn phần tử trên máy → thêm dòng vào `ELEMENTS` ở `../platform/chon-phan-tu.js` (bảng selector của trang).
- Thêm hay sửa bước: sửa `flows/luong.js` (mã, chữ, refs lấy từ engine; preset phải có trong `app/presets.js`). Gợi ý viết theo thao tác thật trên app, không thêm bước ngoài `../design/flow.md`.

## Quy trình làm một flow mới (không dùng Figma)

1. Chốt luồng ở `../design/flow.md` (đổi luồng đã chốt thì ghi quyết định trước).
2. Ghi màn và trạng thái vào `../planning/01-danh-sach-man.md`, đọc SRS mục 7 (màn), mục 3 (BR), mục 9 (MSG nguyên văn).
3. Thiếu component → thêm vào `../design-system/` đúng tầng (Base `base/` nếu bỏ app việc cần làm đi vẫn còn nghĩa; Snowflake `snowflake/components/` nếu biết dữ liệu, luật Dayflow; ghi `// Sinh từ:` luồng), ghi vào `app/thieu-component.md` cho tới khi xong. Component mới cần người dùng duyệt trên trang.
4. Thêm quy tắc, thao tác vào `app/state.js`. Vẽ: file `screens/scr-xx-ten.js` chọn template (`DF.TplTabScreen` / `DF.TplFullScreen` / `DF.TplBottomSheet`) → lấp slot → không tạo component trong màn; thêm nhánh chọn màn ở `app/view.js`, nạp file ở `../platform/index.html`. Trạng thái vào `app/presets.js` với tên `SCR-xx / TEN_TRANG_THAI` (khớp tên trong planning).
5. Thêm bước vào `flows/luong.js` (ghi loại nhánh nếu khác `chinh`), khoá nguồn vào `flows/nguon.js`.
6. Kiểm trên trang (`../platform/index.html`, tab App, Flow, Inspect), rồi commit và `git push` (GitHub Pages tự cập nhật, xem `../platform/CLAUDE.md`).
7. Cập nhật cột Handoff trong planning: `Xong` khi người dùng đã duyệt.

## Quy tắc

- Token, component sửa ở `../design-system/`, không sửa ở đây.
- Khung trang, Inspect sửa ở `../platform/`, không đặt ở đây.
- CSS app tiền tố `.app-`; không viết selector chung theo thẻ (`button`, `*`).
- Màn là tầng Screen: chọn đúng một template, lấp slot; chỉ gọi `DF.*`, chỉ dùng class `ds-` / `sf-` / `tpl-` có sẵn trong design system, không tạo class tầng mới, không viết markup class tầng, không cắt chuỗi HTML của component (thiếu prop → sửa design-system). `check-tang.mjs` kiểm. Chạy `bash ../scripts/chay-kiem-tra.sh` trước khi báo xong.
