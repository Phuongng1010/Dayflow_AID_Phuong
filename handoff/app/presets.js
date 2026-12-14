/* Dayflow · App chạy thật — trạng thái mẫu.
   Khoá: "SCR-xx / TEN_TRANG_THAI" (chữ hoa không dấu, nối _), theo planning/01-danh-sach-man.md; dùng mã SRS khi có.
   Mỗi preset bắt đầu từ dữ liệu mẫu (như goTo của engine), rồi chạy thao tác thật của state.
   from: khoá PRESET cũ trong engine (_archive/prototype/tn02-hoan-thanh-mo-lai.html) mà preset này thay. */
(function (g) {
  const DF = g.DF;
  const C = DF.AppCore;
  const LONG = 'Chuẩn bị tài liệu họp quý IV cho cả nhóm: tổng hợp số liệu bán hàng từng tháng, so sánh với cùng kỳ năm trước, ghi rõ nguyên nhân tăng giảm, đề xuất ba hướng làm cho quý I năm sau và gửi trước cho anh Minh góp ý';

  /* [khoá, tên hiển thị, [khoá cũ], chạy(app)] */
  const P = [
    /* SCR-01 Danh sách việc */
    ['SCR-01 / CO_DU_LIEU', 'Có dữ liệu · tab Hôm nay', ['list', 'co-du-lieu'], (a) => { a.render(); a.log('UC-08.1', 'Mở app → Hôm nay', ['k104', 'k105']); }],
    ['SCR-01 / CO_DU_LIEU_SAP_TOI', 'Tab Sắp tới · 7 ngày rồi "Sau này"', ['sap-toi'], (a) => { a.S.tab = 'upcoming'; a.render(); }],
    ['SCR-01 / CO_DU_LIEU_TAT_CA', 'Tab Tất cả · Quá hạn · Có hạn · Không có hạn', ['tat-ca'], (a) => { a.S.tab = 'all'; a.render(); }],
    ['SCR-01 / DANG_TAI', 'Skeleton 3 dòng (1,2 giây rồi hiện dữ liệu)', ['dang-tai'], (a) => a.loadList(false)],
    ['SCR-01 / LOI_TAI', 'Lỗi đọc dữ liệu · Thử lại (UC-08 E1)', ['loi-tai'], (a) => a.loadList(true)],
    ['SCR-01 / TRONG_LAN_DAU', 'Người mới · MSG-15', ['trong-lan-dau'], (a) => { a.S.tasks = []; a.S.everHad = false; a.render(); a.log('UC-08.5', 'Chưa từng có việc → MSG-15', ['k64', 'k113']); }],
    ['SCR-01 / TRONG_DA_XONG_HOM_NAY', 'Hết việc Hôm nay · MSG-16', ['trong-da-xong'], (a) => { a.doneAll((t) => a.inTab(t, 'today')); a.render(); a.log('UC-08.6', 'Hết việc Hôm nay → MSG-16 (đổi tab để xem MSG-17, MSG-18)', ['k65', 'k114', 'k296']); }],
    ['SCR-01 / TRONG_DA_XONG_SAP_TOI', 'Hết việc Sắp tới · MSG-17', ['trong-sap-toi'], (a) => { a.doneAll((t) => a.inTab(t, 'upcoming')); a.S.tab = 'upcoming'; a.render(); a.log('UC-08.6', 'Hết việc Sắp tới → MSG-17', ['k65', 'k297']); }],
    ['SCR-01 / TRONG_DA_XONG_TAT_CA', 'Hết việc Tất cả · MSG-18', ['trong-tat-ca'], (a) => { a.doneAll(() => true); a.S.tab = 'all'; a.render(); a.log('UC-08.6', 'Hết việc Tất cả → MSG-18', ['k65', 'k298']); }],
    ['SCR-01 / DANG_LOC', 'Tất cả lọc Khách A, Khách B · hàng chip', ['dang-loc'], (a) => { a.S.tab = 'all'; a.S.pref.all.labels = ['l4', 'l5']; a.render(); a.log('F3.1.3', 'Tất cả đang lọc Khách A, Khách B → hàng chip ghi tên, ✕, Xoá lọc', ['f132', 'k231', 'dl10']); }],
    ['SCR-01 / LOC_KHONG_CO', 'Hôm nay lọc Khách B · MSG-19', ['loc-khong-co'], (a) => { a.S.pref.today.labels = ['l5']; a.render(); a.log('F3.1.4', 'Hôm nay lọc Khách B → không việc nào khớp, MSG-19', ['f133', 'k68', 'k299']); }],
    ['SCR-01 / QUA_HAN_THU_GON', 'Nhóm Quá hạn > 5 việc · thu gọn', ['qua-han-thu-gon'], (a) => { a.addOverdue(6); a.render(); a.log('UC-08.3', 'Nhóm Quá hạn có 7 việc (> 5) → thu gọn mặc định, tiêu đề vẫn hiện số việc', ['k32', 'r188']); }],
    ['SCR-01 / QUA_HAN_MO', 'Nhóm Quá hạn > 5 việc · đã mở', [], (a) => { a.addOverdue(6); a.render(); a.toggleCollapse(); }],
    ['SCR-01 / BADGE_99', 'Badge Hôm nay tối đa "99+"', [], (a) => a.sim('many')],
    ['SCR-01 / THEO_UU_TIEN', 'Sắp Theo ưu tiên · giữ nhóm Quá hạn', ['theo-uu-tien'], (a) => { a.S.tab = 'all'; a.S.pref.all.sort = 'prio'; a.render(); a.log('F3.2.2', 'Tất cả sắp Theo ưu tiên → bỏ nhóm Có hạn / Không có hạn, giữ Quá hạn', ['k36', 'ds14', 'x_sortgroup']); }],
    ['SCR-01 / VUOT_TRAI_XOA', 'Vuốt trái · lộ nút Xoá', ['swipe'], (a) => { const g0 = a.groups('today')[0]; if (g0) a.revealSwipe(g0.items[0].id); }],
    ['SCR-01 / DA_XOA_MSG_08', 'Đã xoá · snackbar MSG-08 · Hoàn tác', [], (a) => a.swipeDelete('t4')],
    ['SCR-01 / DANG_HOAN_THANH', 'Ô tròn đầy · giữ 4 giây để xem (chạm lại để huỷ)', ['dang-hoan-thanh'], (a) => { a.complete('t4', 'circle'); a.holdCompleting('t4', 4000); a.log(null, 'Giả lập: giữ trạng thái DANG_HOAN_THANH 4 giây để xem; chạm lại ô tròn để huỷ', ['h57']); }],
    ['SCR-01 / CHO_HOAN_TAC_MSG_10', 'Hoàn thành · snackbar MSG-10 · Hoàn tác', ['cho-hoan-tac'], (a) => a.complete('t3', 'circle')],
    ['SCR-01 / VIEC_CUOI_MSG_16', 'Xong việc cuối của Hôm nay → MSG-16', ['viec-cuoi'], (a) => { a.doneAll((t) => a.inTab(t, 'today') && t.id !== 't4'); a.render(); a.later(() => a.complete('t4', 'circle'), 500); }],

    /* SCR-02 Thêm nhanh */
    ['SCR-02 / TRONG', 'Trống · mở từ Tất cả (không chip mặc định)', [], (a) => { a.S.tab = 'all'; a.openAdd(); }],
    ['SCR-02 / CO_CHIP_MAC_DINH', 'Trống · chip Hôm nay mặc định', ['add'], (a) => a.openAdd()],
    ['SCR-02 / DANG_GO', 'Đang gõ · Lưu bật', ['add-filled'], (a) => { a.openAdd(); a.setAddTitle('Chuẩn bị slide họp thứ Hai'); }],
    ['SCR-02 / CO_CHIP', 'Có chip hạn · ưu tiên · nhãn', [], (a) => { a.openAdd(); a.setAddTitle('Gửi hợp đồng cho Khách A'); Object.assign(a.UI.add, { due: C.addDays(C.TODAY, 1), prio: 3, labels: ['l4'] }); a.render(); }],
    ['SCR-02 / BAN_NHAP', 'Điền lại bản nháp ("Bản nháp")', [], (a) => { a.S.draft = { title: 'Mua giấy in', due: C.TODAY, time: null, prio: 0, labels: [], note: '', saved: a.stamp() }; a.openAdd(); }],
    ['SCR-02 / LOI_MSG_01', 'Bấm Lưu khi trống · MSG-01', [], (a) => { a.openAdd(); a.saveAdd(false); }],
    ['SCR-02 / BO_DEM_180', '≥ 180 ký tự · bộ đếm', [], (a) => { a.openAdd(); a.setAddTitle(LONG.slice(0, 185)); }],
    ['SCR-02 / BO_DEM_200', 'Đủ 200 ký tự', [], (a) => { a.openAdd(); a.setAddTitle((LONG + ' ' + LONG).slice(0, 200)); }],
    ['SCR-02 / DA_LUU_MSG_03', 'Lưu việc khác danh sách · MSG-03 · Xem', [], (a) => { a.openAdd(); a.setAddTitle('Gửi hợp đồng cho Khách A'); a.UI.add.due = C.addDays(C.TODAY, 1); a.saveAdd(false); }],
    ['SCR-02 / MENU_UU_TIEN', 'Menu Ưu tiên 4 mức', ['prio'], (a) => { a.openAdd(); a.openPrio('add'); }],
    ['SCR-02 / TRUOC_MO_RONG', 'Có tiêu đề · sẵn sàng bấm Mở rộng', ['expand'], (a) => { a.openAdd(); a.setAddTitle('Lên kế hoạch tuần'); }],

    /* SCR-04 Chọn hạn */
    ['SCR-04 / CHUA_CO_HAN', 'Chưa có hạn', [], (a) => { a.S.tab = 'all'; a.openAdd(); a.openDue('add'); }],
    ['SCR-04 / DA_CO_HAN', 'Đã có hạn · hiện "Bỏ hạn"', ['due'], (a) => { a.openAdd(); a.openDue('add'); }],
    ['SCR-04 / NGAY_DA_QUA', 'Chọn ngày đã qua · ghi chú quá hạn', [], (a) => { a.openAdd(); a.openDue('add'); a.duePick(C.addDays(C.TODAY, -3)); }],
    ['SCR-04 / THEM_GIO', 'Bật thêm giờ', [], (a) => { a.openAdd(); a.openDue('add'); a.dueToggleTime(); }],

    /* SCR-05 Chọn nhãn */
    ['SCR-05 / DANH_SACH_NHAN', 'Danh sách nhãn', ['labels'], (a) => { a.openAdd(); a.setAddTitle('Gửi bản nháp hợp đồng'); a.openLabels('add'); }],
    ['SCR-05 / DANG_GO_LOC', 'Gõ "Kh" · lọc nhãn', [], (a) => { a.openAdd(); a.openLabels('add'); a.labelQuery('Kh'); }],
    ['SCR-05 / TAO_NHAN', 'Không khớp · dòng "Tạo nhãn …"', [], (a) => { a.openAdd(); a.openLabels('add'); a.labelQuery('Gia đình'); }],
    ['SCR-05 / DU_3_NHAN_MSG_04', 'Đủ 3 nhãn · MSG-04', [], (a) => { a.openAdd(); a.openLabels('add'); ['l1', 'l2', 'l3'].forEach((id) => a.labelToggle(id)); }],
    ['SCR-05 / DU_20_NHAN_MSG_05', 'Đủ 20 nhãn · MSG-05', [], (a) => { for (let i = 6; i <= 20; i++) a.S.labels.push({ id: 'l' + i, name: 'Nhãn ' + i, color: i % 12 }); a.openAdd(); a.openLabels('add'); a.labelQuery('Gia đình'); }],
    ['SCR-05 / CHUA_CO_NHAN', 'Chưa có nhãn nào', [], (a) => { a.S.labels = []; a.S.tasks.forEach((t) => { t.labels = []; }); a.openAdd(); a.openLabels('add'); }],

    /* SCR-03 Chi tiết việc */
    ['SCR-03 / VIEC_DA_TAO', 'Việc đã tạo', ['detail'], (a) => { a.openDetail('t2'); a.log('F1.4.1', 'Chạm việc → mở Chi tiết', ['s176', 's283']); }],
    ['SCR-03 / CHUA_CO_TIEU_DE', 'Mở từ Mở rộng · chưa có tiêu đề', [], (a) => { a.openAdd(); a.expand(); }],
    ['SCR-03 / VIEC_DA_XONG', 'Việc đã xong · "Đã hoàn thành lúc"', ['chi-tiet-xong'], (a) => { a.openDetail('t2'); const t = a.S.tasks.find((x) => x.id === 't2'); Object.assign(t, { status: 'DONE', doneDay: C.TODAY, doneTime: a.clock(), late: false }); a.render(); a.log('F2.1.6', 'Tích ở Chi tiết → "Đã hoàn thành lúc {giờ}" (giả lập)', ['h108', 'q126']); }],
    ['SCR-03 / DANG_TU_LUU', 'Đang tự lưu (500 ms)', [], (a) => { a.openDetail('t2'); a.setDetailNote('Nộp qua LMS, kèm file Excel số liệu và slide.'); }],
    ['SCR-03 / LOI_MSG_02', 'Xoá trống tiêu đề rồi quay lại · MSG-02', [], (a) => { a.openDetail('t2'); a.setDetailTitle(''); a.detailBack(); }],
    ['SCR-03 / MENU', 'Menu ⋯ · Xoá việc', [], (a) => { a.openDetail('t4'); a.detailMenu(); }],

    /* SCR-06 Quản lý nhãn (và Cài đặt, chưa có mã SCR) */
    ['SCR-06 / CAI_DAT', 'Cài đặt (chưa có mã SCR) · lối vào Nhãn, Bản nháp', ['settings'], (a) => a.settings()],
    ['SCR-06 / CO_NHAN', 'Có nhãn · số việc', ['labelmgr'], (a) => { a.UI.page = 'labelmgr'; a.render(); }],
    ['SCR-06 / DOI_TEN', 'Đổi tên inline', [], (a) => { a.UI.page = 'labelmgr'; a.labelEdit('l1'); }],
    ['SCR-06 / TRUNG_TEN_MSG_09', 'Trùng tên · MSG-09', [], (a) => { a.UI.page = 'labelmgr'; a.labelEdit('l1'); a.labelRename('l1', 'Học'); }],
    ['SCR-06 / BANG_MAU', 'Bảng 12 màu', [], (a) => { a.UI.page = 'labelmgr'; a.palToggle('l1'); }],
    ['SCR-06 / XOA_NHAN_MSG_06', 'Xoá nhãn · popup MSG-06', [], (a) => { a.UI.page = 'labelmgr'; a.labelDelete('l5'); }],
    ['SCR-06 / TRONG', 'Màn trống', [], (a) => { a.S.labels = []; a.S.tasks.forEach((t) => { t.labels = []; }); a.UI.page = 'labelmgr'; a.render(); }],

    /* SCR-10 Bản nháp lưu trữ */
    ['SCR-10 / CO_BAN_NHAP', 'Có bản nháp (ô nhập cũng đang có bản nháp)', ['drafts'], (a) => { if (!a.S.draft) a.S.draft = { title: 'Mua vé xe về quê', due: null, time: null, prio: 0, labels: [], note: '', saved: a.stamp() }; a.UI.page = 'drafts'; a.render(); }],
    ['SCR-10 / DA_XOA_HOAN_TAC', 'Xoá bản nháp · Hoàn tác', [], (a) => { a.UI.page = 'drafts'; a.draftDelete('a2'); }],
    ['SCR-10 / THAY_BAN_NHAP_MSG_21', 'Khôi phục khi đang có bản nháp · MSG-21', [], (a) => { a.S.draft = { title: 'Mua vé xe về quê', due: null, time: null, prio: 0, labels: [], note: '', saved: a.stamp() }; a.UI.page = 'drafts'; a.draftRestore('a1'); }],
    ['SCR-10 / TRONG', 'Màn trống', [], (a) => { a.S.archive = []; a.UI.page = 'drafts'; a.render(); }],

    /* SCR-07 Đã xong */
    ['SCR-07 / CO_VIEC', 'Nhóm theo ngày · số việc · Xong trễ', ['da-xong'], (a) => { a.S.tab = 'done'; a.render(); a.log('F2.2.1', 'Mở tab Đã xong', ['f110', 'h143', 'h35']); }],
    ['SCR-07 / MO_LAI_MSG_11', 'Bỏ tích · MSG-11', [], (a) => { a.S.tab = 'done'; a.reopen('d1'); }],
    ['SCR-07 / VUOT_TRAI_XOA', 'Vuốt trái việc đã xong · Xoá', [], (a) => { a.S.tab = 'done'; a.revealSwipe('d4'); }],
    ['SCR-07 / MENU', 'Menu ⋯', [], (a) => { a.S.tab = 'done'; a.doneMenu(); }],
    ['SCR-07 / XAC_NHAN_MSG_12', 'Xoá tất cả · popup MSG-12', ['xoa-tat-ca'], (a) => { a.S.tab = 'done'; a.render(); a.clearDone(); }],
    ['SCR-07 / DA_XOA_MSG_13', 'Đã xoá tất cả · snackbar MSG-13', [], (a) => { a.S.tab = 'done'; a.clearDone(); a.dialogOk(); }],
    ['SCR-07 / TRONG_MSG_14', 'Màn trống MSG-14 · menu disabled', ['da-xong-trong'], (a) => { a.S.tasks = a.S.tasks.filter((t) => t.status !== 'DONE'); a.S.tab = 'done'; a.render(); a.log('F2.2.6', 'Chưa có việc nào xong → MSG-14; mục menu "Xoá tất cả" disabled', ['h151', 'h257', 'h188']); }],

    /* SCR-08 Bộ lọc & sắp xếp */
    ['SCR-08 / CHUA_CHON', 'Chưa chọn', ['loc-chua-chon'], (a) => { a.S.tab = 'all'; a.openFilter(false); }],
    ['SCR-08 / DA_CHON', 'Đã chọn nhãn + ưu tiên', ['loc-da-chon'], (a) => { a.S.tab = 'all'; a.openFilter(false); a.UI.fpick.labels = ['l4', 'l5']; a.UI.fpick.prios = [2]; a.render(); a.log('F3.1.2', 'Đã chọn nhãn Khách A, Khách B + ưu tiên Trung bình → "Xem n việc"', ['f131', 'k155', 'k37']); }],
    ['SCR-08 / XEM_0_VIEC', '"Xem 0 việc" vẫn bấm được', ['xem-0'], (a) => { a.openFilter(false); a.UI.fpick.labels = ['l5']; a.render(); a.log('F3.1.2', 'Hôm nay không có việc nào của Khách B → "Xem 0 việc", vẫn bấm được', ['k246']); }],
    ['SCR-08 / CHUA_CO_NHAN', 'Chưa có nhãn', ['chua-co-nhan'], (a) => { a.S.labels = []; a.S.tasks.forEach((t) => { t.labels = []; }); a.openFilter(false); a.log('F3.1.1', 'Chưa có nhãn → mục Nhãn hiện "Chưa có nhãn"', ['k242', 'k167']); }],
    ['SCR-08 / SAP_XEP', 'Mở từ nút sắp xếp', ['sap-xep'], (a) => { a.S.tab = 'all'; a.openFilter(true); }],

    /* SCR-09 Tìm kiếm */
    ['SCR-09 / CHUA_NHAP', 'Gợi ý ban đầu', ['chua-nhap'], (a) => a.openSearch()],
    ['SCR-09 / CO_KET_QUA', '"khach" · 2 nhóm, tô từ khoá', ['co-ket-qua'], (a) => { a.openSearch(); Object.assign(a.UI.search, { q: 'khach', kbd: false }); a.runSearch(); }],
    ['SCR-09 / CO_KET_QUA_BO_DAU', '"bao cao" ra "báo cáo"', [], (a) => { a.openSearch(); Object.assign(a.UI.search, { q: 'bao cao', kbd: false }); a.runSearch(); }],
    ['SCR-09 / LOC_KEM', 'Lọc kèm Trạng thái: Chưa xong', ['loc-kem'], (a) => { a.openSearch(); Object.assign(a.UI.search, { q: 'khach', kbd: false, status: 'open' }); a.runSearch(); a.log('F3.3.3', 'Lọc kèm Trạng thái: Chưa xong', ['f147', 'k254']); }],
    ['SCR-09 / KHOP_GHI_CHU', 'Khớp ở ghi chú · dòng phụ', ['ghi-chu'], (a) => { a.openSearch(); Object.assign(a.UI.search, { q: 'lms', kbd: false }); a.runSearch(); a.log('F3.3.2', 'Khớp ở ghi chú, không khớp tiêu đề → dòng phụ hiện đoạn ghi chú', ['k210']); }],
    ['SCR-09 / KHONG_CO_KET_QUA', 'MSG-20', ['khong-co-ket-qua'], (a) => { a.openSearch(); Object.assign(a.UI.search, { q: 'xin visa', kbd: false }); a.runSearch(); }]
  ];

  const LIST = P.map(([key, name, from, run]) => ({ key, scr: key.split(' / ')[0], name, from, run }));
  const BY = Object.fromEntries(LIST.map((p) => [p.key, p]));
  /* Bảng map khoá PRESET cũ (engine) → khoá mới */
  const OLD = {};
  LIST.forEach((p) => p.from.forEach((k) => { OLD[k] = p.key; }));

  /* Chạy một preset trên một app: về dữ liệu mẫu rồi chạy thao tác */
  function apply(app, key) {
    const p = BY[key] || BY[OLD[key]] || BY['SCR-01 / CO_DU_LIEU'];
    app.reset(); app.S = C.seed(); app.S.tab = 'today'; app.logs.length = 0;
    p.run(app); app.render();
    return p.key;
  }

  DF.AppPresets = { list: LIST, byKey: BY, OLD_MAP: OLD, apply };
})(typeof window !== 'undefined' ? window : globalThis);
