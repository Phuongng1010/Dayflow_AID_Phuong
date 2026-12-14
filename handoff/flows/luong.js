/* Dayflow · Luồng handoff: nguồn duy nhất của luồng và bước cho tab Flow, tab Screens.
   Gốc: FLOWS_BY trong engine prototype (_archive/prototype/tn02-hoan-thanh-mo-lai.html), giữ nguyên mã luồng, mã bước, chữ, refs.
   Mỗi bước thêm: preset bắt đầu (tên mới "SCR-xx / TEN", map từ khoá cũ qua DF.App.OLD_MAP), mã ghi nhận (khớp `step` trong log của app),
   gợi ý thao tác (soạn lại từ gợi ý khung của flow.js cũ, nay ở thư mục _archive/flow/, cho khớp app chạy thật).
   Khác biệt với 12 luồng của flow.js cũ: xem flows/khac-biet-luong.md.
   Mỗi bước có loại nhánh `nhanh`: chinh | loi | rong | huy | canh-bao (bảng NHANH, kèm lý do `nhanhVi`).
   Xuất: DF.FLOWS = { TN, map, scrName, scrTn, flows, steps, byStep, byFlow, hashOf, fromHash, NHANH_TEN, nhanhDem } */
(function (g) {
  const DF = g.DF = g.DF || {};
  const TN = { TN01: 'Quản lý task', TN02: 'Hoàn thành & mở lại', TN03: 'Xem, lọc & tìm kiếm' };

  /* Bản đồ màn (design/flow.md): [mã, tên, TN] */
  const MAP = [
    ['SCR-01', 'Danh sách việc', 'TN03'], ['SCR-02', 'Thêm nhanh', 'TN01'], ['SCR-03', 'Chi tiết việc', 'TN01'], ['SCR-04', 'Chọn hạn', 'TN01'], ['SCR-05', 'Chọn nhãn', 'TN01'],
    ['SCR-06', 'Quản lý nhãn', 'TN01'], ['SCR-07', 'Đã xong', 'TN02'], ['SCR-08', 'Bộ lọc & sắp xếp', 'TN03'], ['SCR-09', 'Tìm kiếm', 'TN03'], ['SCR-10', 'Bản nháp lưu trữ', 'TN01']
  ];

  /* Mỗi bước: [mã bước, chữ, refs, khoá cũ của engine (go), preset bắt đầu, gợi ý thao tác] */
  const RAW = [
    /* TN01 */
    { tn: 'TN01', id: 'F1.1', name: 'Tạo việc · ô nhập nổi trên bàn phím', ref: 'f52', steps: [
      ['F1.1.1', 'Bấm "+" → mở Thêm nhanh, bàn phím bật, chip mặc định', ['f52', 's120', 's121', 's39', 'p119', 'p123'], 'add', 'SCR-02 / CO_CHIP_MAC_DINH',
        'Chạm ra ngoài để đóng, rồi bấm "+" → Thêm nhanh mở, chip Hôm nay mặc định'],
      ['F1.1.2', 'Gõ tiêu đề → nút Lưu bật khi hợp lệ', ['f53', 's123', 's33', 's301'], 'add', 'SCR-02 / CO_CHIP_MAC_DINH',
        'Gõ tiêu đề vào ô nhập → nút Lưu bật'],
      ['F1.1.3', '(Tuỳ chọn) Hạn / Ưu tiên / Nhãn, chọn xong quay về ô nhập', ['f54', 's122', 's133', 's297', 'p135'], 'due', 'SCR-04 / DA_CO_HAN',
        'Chọn "Ngày mai" rồi bấm Xong (chip Ưu tiên, Nhãn cũng được)'],
      ['F1.1.4', 'Bấm Lưu hoặc Xong → việc vào danh sách, ô nhập trống để ghi tiếp', ['f55', 's124', 's125', 's132', 'p125', 'p129'], 'add-filled', 'SCR-02 / DANG_GO',
        'Bấm Lưu (hoặc phím Xong) → ô nhập trống để ghi tiếp'],
      ['F1.1.5', 'Vuốt xuống / chạm ngoài → đóng; còn chữ → giữ bản nháp', ['f56', 's126', 's135', 's38', 'p127'], 'add-filled', 'SCR-02 / DANG_GO',
        'Chạm ra ngoài ô nhập → giữ bản nháp; bấm "+" lần nữa để thấy bản nháp'],
      ['F1.1.6', 'Nhánh "Mở rộng" → Chi tiết, mang theo dữ liệu', ['f58', 's136', 's299', 'p141'], 'expand', 'SCR-02 / TRUOC_MO_RONG',
        'Bấm Mở rộng → sang Chi tiết, mang theo dữ liệu']] },
    { tn: 'TN01', id: 'F1.2', name: 'Xoá việc · vuốt trái, Hoàn tác 5 giây', ref: 'f66', steps: [
      ['F1.2.1', 'Vuốt trái dòng việc → lộ nút Xoá đỏ', ['f66', 's224', 's284', 'dx9', 'p163'], 'swipe', 'SCR-01 / VUOT_TRAI_XOA',
        'Bấm ra ngoài để đóng, rồi vuốt trái một dòng việc → lộ nút Xoá'],
      ['F1.2.2', 'Bấm Xoá → ẩn việc, snackbar MSG-08 · Hoàn tác', ['f67', 's226', 's404', 's42', 'dx10', 'p167'], 'swipe', 'SCR-01 / VUOT_TRAI_XOA',
        'Bấm Xoá → snackbar MSG-08'],
      ['F1.2.3', 'Bấm Hoàn tác → việc về đúng vị trí cũ', ['f68', 's233', 'p169'], 'swipe', 'SCR-01 / VUOT_TRAI_XOA',
        'Bấm Xoá rồi bấm Hoàn tác trong 5 giây'],
      ['F1.2.4', 'Thay thế: Chi tiết → ⋯ → Xoá', ['f70', 's234', 's314', 's418'], 'detail', 'SCR-03 / VIEC_DA_TAO',
        'Bấm ⋯ → Xoá việc']] },
    { tn: 'TN01', id: 'F1.3', name: 'Gán nhãn · ô "Tìm hoặc tạo nhãn"', ref: 'f78', steps: [
      ['F1.3.1', 'Gõ vài chữ → lọc nhãn có sẵn', ['f78', 's330', 'dn9'], 'labels', 'SCR-05 / DANH_SACH_NHAN',
        'Gõ vài chữ, ví dụ "Kh", vào ô tìm nhãn'],
      ['F1.3.2', 'Không khớp → "Tạo nhãn …" → tạo, tự gán màu, chọn sẵn', ['f79', 's134', 's37', 'dn10', 'p139'], 'labels', 'SCR-05 / DANH_SACH_NHAN',
        'Gõ tên nhãn chưa có, ví dụ "Gia đình", rồi chạm "Tạo nhãn …"'],
      ['F1.3.3', 'Bấm Xong → về ô nhập / Chi tiết với chip nhãn', ['f80', 's332', 's298'], 'labels', 'SCR-05 / DANH_SACH_NHAN',
        'Bấm Xong → chip nhãn trên ô nhập']] },
    { tn: 'TN01', id: 'F1.4', name: 'Sửa việc · tự lưu', ref: 'f84', steps: [
      ['F1.4.1', 'Chạm việc → Chi tiết', ['f84', 's176', 's283', 'p149'], 'detail', 'SCR-03 / VIEC_DA_TAO',
        'Bấm Quay lại, rồi chạm một việc trong danh sách'],
      ['F1.4.2', 'Sửa trường nào lưu trường đó sau 500 ms, cập nhật "Sửa lúc"', ['f84', 's40', 's179', 's313', 'p151', 'p64'], 'detail', 'SCR-03 / VIEC_DA_TAO',
        'Sửa ghi chú → sau 500 ms "Sửa lúc" cập nhật'],
      ['F1.4.3', 'Xoá trống tiêu đề rồi quay lại → giữ tên cũ, MSG-02', ['f84', 's41', 's187', 's398', 'p153'], 'detail', 'SCR-03 / VIEC_DA_TAO',
        'Xoá trống tiêu đề rồi bấm Quay lại → MSG-02'],
      ['F1.4.4', 'Đổi hạn làm việc rời danh sách → MSG-03', ['f84', 's188', 's399', 'p155'], 'detail', 'SCR-03 / VIEC_DA_TAO',
        'Chạm Hạn → chọn "Tuần sau" → Xong → Quay lại → MSG-03']] },
    { tn: 'TN01', id: 'F1.5', name: 'Quản lý nhãn · Bản nháp', ref: 'f88', steps: [
      ['F1.5.1', 'Cài đặt → Nhãn: đổi tên inline, trùng → MSG-09', ['f88', 's263', 's264', 's339', 's274', 'p177', 'p179'], 'labelmgr', 'SCR-06 / CO_NHAN',
        'Chạm tên "Công việc", gõ "Học", chạm ra ngoài → MSG-09'],
      ['F1.5.2', 'Đổi màu bằng chấm màu đầu dòng', ['f88', 's342', 's37', 'x_palette'], 'labelmgr', 'SCR-06 / CO_NHAN',
        'Chạm chấm màu đầu dòng → chọn một màu'],
      ['F1.5.3', 'Xoá nhãn → MSG-06 kèm số việc', ['f88', 's340', 's402', 's43', 'p181'], 'labelmgr', 'SCR-06 / CO_NHAN',
        'Bấm thùng rác ở "Khách B" → MSG-06 → Xoá nhãn'],
      ['F1.5.4', 'Cài đặt → Bản nháp: chạm để khôi phục, trùng → MSG-21', ['f89', 's349', 's406', 's287'], 'drafts', 'SCR-10 / CO_BAN_NHAP',
        'Bấm Khôi phục ở một bản nháp → MSG-21 → Thay thế'],
      ['F1.5.5', 'Vuốt trái bản nháp để xoá, có Hoàn tác', ['f89', 's350', 'x_draftdel'], 'drafts', 'SCR-10 / CO_BAN_NHAP',
        'Bấm Xoá ở bản nháp "Không có tiêu đề" → Hoàn tác']] },
    /* TN02 */
    { tn: 'TN02', id: 'F2.1', name: 'Hoàn thành · tích 1 lần, snackbar Hoàn tác', ref: 'f99', steps: [
      ['F2.1.1', 'Chạm ô tròn (hoặc vuốt phải > 40%) → ô đầy, gạch ngang, rung nhẹ, giữ 1 giây', ['f99', 'h31', 'h32', 'h57', 'h206', 'h209', 'dh9', 'q114'], 'dang-hoan-thanh', 'SCR-01 / DANG_HOAN_THANH',
        'Chạm ô tròn (hoặc vuốt phải > 40%) dòng "Sửa banner…"'],
      ['F2.1.2', '(Tuỳ chọn) chạm lại trong 1 giây → huỷ, không ghi gì', ['f100', 'h106', 'q116'], 'dang-hoan-thanh', 'SCR-01 / DANG_HOAN_THANH',
        'Chạm ô tròn rồi chạm lại trong 1 giây → huỷ'],
      ['F2.1.3', 'Sau 1 giây việc rời danh sách, snackbar MSG-10 · Hoàn tác', ['f101', 'h33', 'h98', 'h99', 'h253', 'dh10', 'q118'], 'cho-hoan-tac', 'SCR-01 / CHO_HOAN_TAC_MSG_10',
        'Chạm ô tròn một việc, chờ 1 giây → snackbar MSG-10'],
      ['F2.1.4', 'Bấm Hoàn tác trong 5 giây → việc về đúng vị trí cũ', ['h107', 'h34'], 'cho-hoan-tac', 'SCR-01 / CHO_HOAN_TAC_MSG_10',
        'Bấm Hoàn tác trên snackbar trong 5 giây'],
      ['F2.1.5', 'Việc cuối của Hôm nay → MSG-16 "Bạn đã xong hết việc hôm nay!"', ['f102', 'h109', 'h100', 'k296', 'x_pendingempty'], 'viec-cuoi', 'SCR-01 / VIEC_CUOI_MSG_16',
        'Chờ: việc cuối tự được tích, hết 5 giây hoàn tác → MSG-16'],
      ['F2.1.6', 'Thay thế: tích ở Chi tiết → ở lại, "Đã hoàn thành lúc {giờ}"', ['h108', 'h196', 'q124', 'q126', 'x_donetime', 'x_detailtick'], 'chi-tiet-xong', 'SCR-03 / VIEC_DA_XONG',
        'Bỏ tích rồi tích lại ô tròn ở Chi tiết → ở lại màn']] },
    { tn: 'TN02', id: 'F2.2', name: 'Xem lại & mở lại · tab Đã xong', ref: 'f110', steps: [
      ['F2.2.1', 'Mở tab Đã xong → nhóm Hôm nay / Hôm qua / {thứ, dd/mm} + số việc; "Xong lúc", "Xong trễ"', ['f110', 'h35', 'h143', 'h218', 'h219', 'dd9', 'dd11', 'q134', 'q136'], 'da-xong', 'SCR-07 / CO_VIEC',
        'Mở tab khác rồi mở lại tab Đã xong'],
      ['F2.2.2', 'Bỏ tích 1 việc → về CHUA_XONG, toast MSG-11 "Đã chuyển về {danh sách}"', ['f111', 'h144', 'h145', 'h254', 'h34', 'dd10', 'q144'], 'da-xong', 'SCR-07 / CO_VIEC',
        'Bỏ tích "Trả lời email…" → MSG-11'],
      ['F2.2.3', 'Mở lại việc có hạn đã qua → nhóm Quá hạn, MSG-11 nêu "Hôm nay"', ['h153', 'h34', 'q146'], 'da-xong', 'SCR-07 / CO_VIEC',
        'Bỏ tích "Gửi báo giá…" (hạn đã qua) → về nhóm Quá hạn'],
      ['F2.2.4', 'Chạm việc → Chi tiết, sửa được, không đổi trạng thái', ['h152'], 'da-xong', 'SCR-07 / CO_VIEC',
        'Chạm một việc đã xong → Chi tiết'],
      ['F2.2.5', 'Vuốt trái việc đã xong → Xoá như TN01', ['h135', 'q158', 's404'], 'da-xong', 'SCR-07 / CO_VIEC',
        'Vuốt trái "Nộp đơn…" → Xoá'],
      ['F2.2.6', 'Chưa có việc nào xong → màn trống MSG-14', ['h151', 'h220', 'h257', 'q138'], 'da-xong-trong', 'SCR-07 / TRONG_MSG_14',
        'Màn trống MSG-14 khi chưa có việc nào xong']] },
    { tn: 'TN02', id: 'F2.3', name: 'Xoá tất cả việc đã xong', ref: 'f119', steps: [
      ['F2.3.1', 'Menu ⋯ → "Xoá tất cả việc đã xong" → popup MSG-12 ghi số việc', ['f119', 'h178', 'h179', 'h255', 'h36', 'dc9', 'dc10', 'q154', 'q156'], 'xoa-tat-ca', 'SCR-07 / XAC_NHAN_MSG_12',
        'Bấm Huỷ, rồi ⋯ → "Xoá tất cả việc đã xong"'],
      ['F2.3.2', 'Xác nhận → ẩn toàn bộ, snackbar MSG-13 · Hoàn tác 5 giây', ['f120', 'h181', 'h256', 'dc11', 'f162'], 'xoa-tat-ca', 'SCR-07 / XAC_NHAN_MSG_12',
        'Bấm Xoá trên popup MSG-12'],
      ['F2.3.3', 'Bấm Hoàn tác → hiện lại toàn bộ', ['h187'], 'xoa-tat-ca', 'SCR-07 / XAC_NHAN_MSG_12',
        'Bấm Xoá, rồi Hoàn tác trên snackbar MSG-13'],
      ['F2.3.4', 'Không có việc nào → mục menu disabled', ['h188', 'q154'], 'da-xong-trong', 'SCR-07 / TRONG_MSG_14',
        'Bấm ⋯ → mục "Xoá tất cả" bị mờ']] },
    /* TN03 */
    { tn: 'TN03', id: 'UC-08', name: 'Xem danh sách & màn trống (SRS, flow.md chưa có bước)', ref: 'k104', steps: [
      ['UC-08.1', 'Mở app → Hôm nay: nhóm Quá hạn, nhóm Hôm nay, badge', ['k104', 'k105', 'k31', 'k40', 'k218', 'r115', 'r117'], 'co-du-lieu', 'SCR-01 / CO_DU_LIEU',
        'Xem nhóm Quá hạn, nhóm Hôm nay và badge'],
      ['UC-08.2', 'Đổi tab Sắp tới (7 ngày rồi "Sau này") / Tất cả (Quá hạn · Có hạn · Không có hạn)', ['k107', 'k33', 'k34', 'r127', 'r129', 'r131'], 'sap-toi', 'SCR-01 / CO_DU_LIEU_SAP_TOI',
        'Chạm tab Sắp tới, rồi tab Tất cả'],
      ['UC-08.3', 'Nhóm Quá hạn > 5 việc → thu gọn; chạm tiêu đề để mở, nhớ theo tab', ['k32', 'k232', 'r188', 'f157'], 'qua-han-thu-gon', 'SCR-01 / QUA_HAN_THU_GON',
        'Chạm tiêu đề Quá hạn để mở, chạm lại để thu gọn'],
      ['UC-08.4', 'Đang đọc dữ liệu → skeleton 3 dòng', ['k63'], 'dang-tai', 'SCR-01 / DANG_TAI',
        'Skeleton 3 dòng, 1,2 giây rồi hiện dữ liệu (Chạy lại bước để xem lại)'],
      ['UC-08.5', 'Người mới → MSG-15 + "Thêm việc đầu tiên"', ['k64', 'k113', 'k295', 'r119'], 'trong-lan-dau', 'SCR-01 / TRONG_LAN_DAU',
        'MSG-15; bấm "Thêm việc đầu tiên"'],
      ['UC-08.6', 'Hết việc → MSG-16 / MSG-17 / MSG-18 theo tab', ['k65', 'k114', 'k296', 'k297', 'k298', 'r119'], 'trong-da-xong', 'SCR-01 / TRONG_DA_XONG_HOM_NAY',
        'Hết việc Hôm nay → MSG-16; MSG-17, MSG-18 có ở trạng thái TRONG_DA_XONG_SAP_TOI, _TAT_CA']] },
    { tn: 'TN03', id: 'F3.1', name: 'Lọc · hàng chip luôn hiện', ref: 'f130', steps: [
      ['F3.1.1', 'Bấm nút Lọc → mở Bộ lọc & sắp xếp', ['f130', 'k152', 'k153', 'k220', 'dl11'], 'loc-chua-chon', 'SCR-08 / CHUA_CHON',
        'Đóng Bộ lọc & sắp xếp, rồi bấm nút Lọc ở đầu danh sách'],
      ['F3.1.2', 'Chọn nhãn / ưu tiên → nút "Xem {n} việc" cập nhật ngay', ['f131', 'k154', 'k155', 'k246', 'k37', 'dl12', 'r139'], 'loc-da-chon', 'SCR-08 / DA_CHON',
        'Chọn hoặc bỏ nhãn, ưu tiên → "Xem n việc" đổi ngay'],
      ['F3.1.3', 'Bấm "Xem {n} việc" → hàng chip ghi tên giá trị, mỗi chip có ✕, cuối là "Xoá lọc"', ['f132', 'k157', 'k231', 'k67', 'dl9', 'dl10', 'r141', 'f163'], 'dang-loc', 'SCR-01 / DANG_LOC',
        'Bấm nút Lọc, đổi lựa chọn rồi bấm "Xem n việc"'],
      ['F3.1.4', 'Không việc nào khớp → MSG-19 + "Xoá lọc"', ['f133', 'k165', 'k68', 'k299', 'r143'], 'loc-khong-co', 'SCR-01 / LOC_KHONG_CO',
        'Không việc nào khớp → MSG-19 và nút "Xoá lọc"'],
      ['F3.1.5', 'Bấm ✕ trên chip / "Xoá lọc" → bỏ giá trị, sắp xếp giữ nguyên', ['k163', 'k164'], 'dang-loc', 'SCR-01 / DANG_LOC',
        'Bấm ✕ trên một chip, hoặc "Xoá lọc"'],
      ['F3.1.6', 'Đổi tab → bộ lọc nhớ riêng từng tab', ['k37', 'k116', 'r145'], 'dang-loc', 'SCR-01 / DANG_LOC',
        'Mở tab khác rồi quay lại Tất cả → bộ lọc vẫn nhớ']] },
    { tn: 'TN03', id: 'F3.2', name: 'Sắp xếp · nút ghi tên', ref: 'f137', steps: [
      ['F3.2.1', 'Nút ghi tên "Theo hạn" → chọn cách sắp xếp trong Bộ lọc & sắp xếp', ['f137', 'ds9', 'ds10', 'k244', 'r151', 'x_sortbtn'], 'sap-xep', 'SCR-08 / SAP_XEP',
        'Đóng Bộ lọc & sắp xếp, rồi bấm nút "Theo hạn" ở hàng chip'],
      ['F3.2.2', 'Theo ưu tiên / Mới tạo trước → bỏ nhóm theo ngày, giữ nhóm Quá hạn', ['k36', 'ds14', 'r153', 'x_sortgroup'], 'theo-uu-tien', 'SCR-01 / THEO_UU_TIEN',
        'Bấm "Theo ưu tiên", chọn "Mới tạo trước" → "Xem n việc"']] },
    { tn: 'TN03', id: 'F3.3', name: 'Tìm kiếm · màn riêng', ref: 'f145', steps: [
      ['F3.3.1', 'Bấm Tìm → màn Tìm kiếm, gợi ý "Gõ để tìm trong tất cả việc, kể cả việc đã xong"', ['f145', 'k198', 'k199', 'k253', 'k221', 'dk9'], 'chua-nhap', 'SCR-09 / CHUA_NHAP',
        'Bấm Huỷ, rồi bấm Tìm ở đầu danh sách'],
      ['F3.3.2', 'Gõ từ khoá → sau 300 ms: nhóm "Chưa xong" rồi "Đã xong", tô đậm phần khớp', ['f146', 'k38', 'k39', 'k201', 'k255', 'k256', 'dk10', 'r161', 'r163', 'r165'], 'co-ket-qua', 'SCR-09 / CO_KET_QUA',
        'Gõ từ khoá khác, ví dụ "báo"; chờ 300 ms'],
      ['F3.3.3', '(Tuỳ chọn) chip lọc kèm Trạng thái / Nhãn / Ưu tiên', ['f147', 'k254', 'k39', 'dk11', 'x_smenu'], 'loc-kem', 'SCR-09 / LOC_KEM',
        'Chạm chip Trạng thái, Nhãn hoặc Ưu tiên để lọc kèm'],
      ['F3.3.4', 'Chạm kết quả → Chi tiết; quay lại giữ từ khoá', ['f148', 'k203', 'k212'], 'co-ket-qua', 'SCR-09 / CO_KET_QUA',
        'Chạm một kết quả → Chi tiết → Quay lại'],
      ['F3.3.5', 'Không có kết quả → MSG-20 nhắc lại từ khoá', ['f149', 'k209', 'k257', 'k300', 'dk12', 'r167'], 'khong-co-ket-qua', 'SCR-09 / KHONG_CO_KET_QUA',
        'Gõ từ khoá không có, ví dụ "xin visa" → MSG-20']] }
  ];

  /* Bước không có dòng log riêng trong app: nhận theo trạng thái sau mỗi lần app đổi */
  const KHI = {
    'F2.3.4': (app) => !!(app.UI.menu && app.UI.menu.kind === 'done') && app.doneTasks().length === 0
  };

  /* Loại nhánh của bước (đợt 2). Suy từ chữ bước và SRS:
     loi = thông báo lỗi do nhập sai (MSG lỗi) · rong = màn / mục trống (MSG màn trống, menu tắt vì không có gì) ·
     huy = huỷ, hoàn tác, đóng, bỏ lựa chọn · canh-bao = popup xác nhận / cảnh báo trước thao tác ảnh hưởng nhiều việc · chinh = còn lại (luồng chính, nhánh thay thế).
     Bước không có trong bảng là chinh. */
  const NHANH = {
    'F1.1.5': ['huy', 'chạm ngoài / vuốt xuống đóng Thêm nhanh, giữ bản nháp (BR-28)'],
    'F1.2.3': ['huy', 'Hoàn tác xoá (MSG-08)'],
    'F1.4.3': ['loi', 'tiêu đề rỗng → MSG-02 (BR-08, UC-02 A1)'],
    'F1.5.1': ['loi', 'đổi tên trùng → MSG-09 (UC-04 E1)'],
    'F1.5.3': ['canh-bao', 'xoá nhãn → popup xác nhận MSG-06 (BR-10)'],
    'F1.5.4': ['canh-bao', 'khôi phục bản nháp trùng → popup MSG-21'],
    'F2.1.2': ['huy', 'chạm lại trong 1 giây → huỷ hoàn thành'],
    'F2.1.4': ['huy', 'Hoàn tác hoàn thành (MSG-10)'],
    'F2.1.5': ['rong', 'việc cuối của Hôm nay → màn trống MSG-16'],
    'F2.2.6': ['rong', 'chưa có việc xong → màn trống MSG-14'],
    'F2.3.1': ['canh-bao', 'xoá tất cả việc đã xong → popup xác nhận MSG-12 (BR-17)'],
    'F2.3.3': ['huy', 'Hoàn tác xoá tất cả (MSG-13)'],
    'F2.3.4': ['rong', 'không có việc đã xong → mục menu tắt'],
    'UC-08.5': ['rong', 'người mới → màn trống MSG-15'],
    'UC-08.6': ['rong', 'hết việc → màn trống MSG-16 / MSG-17 / MSG-18'],
    'F3.1.4': ['rong', 'lọc không khớp → màn trống MSG-19'],
    'F3.1.5': ['huy', 'bỏ giá trị lọc (✕ trên chip, Xoá lọc)'],
    'F3.3.5': ['rong', 'tìm không có kết quả → MSG-20']
  };
  const NHANH_TEN = { chinh: 'chính', loi: 'lỗi', rong: 'rỗng', huy: 'huỷ', 'canh-bao': 'cảnh báo' };

  const slug = (id) => id.toLowerCase().replace(/\./g, '-');
  const flows = RAW.map((f) => ({
    ...f, short: f.name.split(' · ')[0].replace(/ \(.*\)$/, ''),
    steps: f.steps.map(([id, tx, refs, go, preset, hint], i) => ({ id, tx, refs, go, preset, hint, log: id, khi: KHI[id] || null, i, flow: f.id, tn: f.tn,
      nhanh: NHANH[id] ? NHANH[id][0] : 'chinh', nhanhVi: NHANH[id] ? NHANH[id][1] : '' }))
  }));
  const steps = flows.flatMap((f) => f.steps);
  const byStep = Object.fromEntries(steps.map((s) => [s.id, s]));
  const byFlow = Object.fromEntries(flows.map((f) => [f.id, f]));
  const HASH = {};
  flows.forEach((f) => { HASH[slug(f.id)] = { flow: f, step: f.steps[0] }; f.steps.forEach((s) => { HASH[slug(s.id)] = { flow: f, step: s }; }); });

  /* Link: #f1-1 (luồng, mở bước đầu), #f1-1-3 (bước), #uc-08, #uc-08-2. Link khung cũ #f1-1-3-2 → bước F1.1.3 */
  function fromHash(h) {
    h = String(h || '').replace(/^#/, '').toLowerCase();
    if (HASH[h]) return HASH[h];
    const m = h.match(/^(.+)-\d+$/);
    return m && /^(f\d-\d|uc-08)-\d+$/.test(m[1]) && HASH[m[1]] ? HASH[m[1]] : null;
  }

  /* Bảng đếm bước theo loại nhánh */
  const nhanhDem = Object.fromEntries(Object.keys(NHANH_TEN).map((k) => [k, steps.filter((x) => x.nhanh === k).length]));

  DF.FLOWS = {
    TN, map: MAP, flows, steps, byStep, byFlow, fromHash, NHANH_TEN, nhanhDem,
    scrName: Object.fromEntries(MAP.map(([c, n]) => [c, n])),
    scrTn: Object.fromEntries(MAP.map(([c, , t]) => [c, t])),
    hashOf: (id) => '#' + slug(id)
  };
})(typeof window !== 'undefined' ? window : globalThis);
