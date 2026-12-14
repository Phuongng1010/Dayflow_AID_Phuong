/* Dayflow · Đối chiếu flow với PRD/SRS cho Inspect tab App (ngăn Đối chiếu).
   Chép nguyên FINDINGS_BY (lệch / thiếu / mơ hồ) và MATCHED_BY (chỗ khớp) từ engine
   _archive/prototype/tn02-hoan-thanh-mo-lai.html (dòng 989–1093). Không sửa nội dung, mã.
   go: khoá PRESET cũ của engine → đổi sang preset mới qua DF.App.OLD_MAP (DF.AppPresets.OLD_MAP).
   Xuất DF.REVIEW = { TN01: { findings, matched }, TN02: …, TN03: … }. */
(function (g) {
  const DF = g.DF = g.DF || {};

/* ===== Chép từ engine (FINDINGS_BY, MATCHED_BY) ===== */
const FINDINGS_BY={
 1:[
 {sev:'lech',title:'Flow ghi Ưu tiên mở màn SCR-04/05, SRS ghi Ưu tiên là menu tại chỗ',
  body:'design/flow.md dòng 54 gộp "Hạn / Ưu tiên / Nhãn" vào cột "SCR-02 → SCR-04 / SCR-05". SRS chỉ có Hạn mở SCR-04, Nhãn mở SCR-05; Ưu tiên là menu 4 mức ngay trên SCR-02, không có màn riêng.',
  fix:'Sửa flow.md dòng 54: "Hạn → SCR-04 · Ưu tiên → menu 4 mức · Nhãn → SCR-05".',refs:['f54','s297','s296','s298'],go:'prio'},
 {sev:'lech',title:'Đổi hạn ở Chi tiết dùng MSG-03 "Đã thêm vào …", không đúng ý "đã chuyển sang đâu"',
  body:'PRD yêu cầu thông báo việc đã chuyển sang đâu. SRS UC-02 A2 dùng lại MSG-03, mà câu của MSG-03 là "Đã thêm vào {danh sách}" — đúng cho việc mới tạo, sai nghĩa cho việc đã có. Research cũng ghi cần báo "Đã chuyển sang …".',
  fix:'Thêm MSG-22 "Đã chuyển sang {Hôm nay / Sắp tới / Tất cả} · Xem" cho UC-02 A2, giữ MSG-03 cho tạo việc.',refs:['p155','s188','s399','f84'],go:'detail'},
 {sev:'lech',title:'PRD §3.2 vẫn ghi màu nhãn ngoài phạm vi',
  body:'PRD dòng 48 xếp "Màu và biểu tượng cho nhãn" vào ngoài phạm vi, nhưng chính PRD §10 và SRS BR-05 đã chốt có 12 màu ở MVP. Theo CLAUDE.md, SRS thắng.',
  fix:'Sửa PRD dòng 48 thành "Biểu tượng cho nhãn" (bỏ "Màu").',refs:['p48','p209','s37'],go:'labelmgr'},
 {sev:'thieu',title:'Chưa định nghĩa bảng 12 màu nhãn',
  body:'BR-05 và SCR-06 #5 nói "bảng 12 màu" và "màu kế tiếp chưa dùng" nhưng không có mã màu hay thứ tự. Prototype tạm dùng 12 màu pastel lấy từ concept UI.',
  fix:'Chốt 12 màu (thứ tự + mã) trong concept-ui hoặc SRS, kiểm tra tương phản chữ ink trên từng màu.',refs:['s37','s342','x_palette'],go:'labelmgr'},
 {sev:'thieu',title:'Màn Cài đặt không có mã SCR',
  body:'Điểm vào SCR-06 và SCR-10 đều là "Cài đặt → …" nhưng không có màn Cài đặt trong danh sách SCR-01…10. Prototype dựng tạm 1 màn gồm 2 dòng Nhãn, Bản nháp.',
  fix:'Thêm SCR-11 Cài đặt (hoặc ghi rõ là menu từ header SCR-01).',refs:['s286','s287','x_settings'],go:'settings'},
 {sev:'thieu',title:'Xoá bản nháp có Hoàn tác nhưng không có mã MSG',
  body:'SCR-10 #3 yêu cầu "Xoá ngay, có Hoàn tác 5 giây" nhưng mục 9 không có thông báo cho thao tác này.',
  fix:'Thêm MSG-22/23 "Đã xoá bản nháp · Hoàn tác".',refs:['s350','x_draftdel'],go:'drafts'},
 {sev:'mo',title:'Tiền điều kiện UC-04 mâu thuẫn với màn trống SCR-06',
  body:'UC-04 yêu cầu "Có ít nhất 1 nhãn", nhưng SCR-06 có màn trống "Chưa có nhãn…", tức là vẫn vào được khi chưa có nhãn.',
  fix:'Bỏ tiền điều kiện hoặc đổi thành "Không có".',refs:['s242','s341'],go:'labelmgr'},
 {sev:'mo',title:'Đã đủ 3 nhãn thì dòng "Tạo nhãn …" có còn bấm được?',
  body:'E3 chỉ nói các nhãn khác disabled. Không rõ gõ tên mới khi đã đủ 3 nhãn thì dòng tạo nhãn hiện hay ẩn. Prototype: vẫn hiện nhưng disabled, kèm MSG-04.',
  fix:'Ghi rõ trong SRS SCR-05 #1.',refs:['s144','s330','s331','s400'],go:'labels'},
 {sev:'mo',title:'"Cuối tuần" khi hôm nay là thứ Bảy hoặc Chủ nhật',
  body:'Lối tắt "Cuối tuần (thứ Bảy)" chưa nói hôm nay đã là thứ Bảy/Chủ nhật thì chọn ngày nào. Ngày giả lập trong prototype là thứ Bảy 28/11 nên trùng với "Hôm nay".',
  fix:'Chốt: thứ Bảy → thứ Bảy tuần sau? hay ẩn lối tắt khi trùng Hôm nay.',refs:['s320','p137','x_weekend'],go:'due'},
 {sev:'mo',title:'Flow chưa ghi nhánh lỗi và các trường hợp xoá vĩnh viễn sớm',
  body:'F1.1 không nhắc E1–E5 (tiêu đề rỗng, 200 ký tự, đủ 3 nhãn, đủ 20 nhãn, bộ nhớ đầy). F1.2 không nhắc xoá vĩnh viễn khi xoá việc khác hoặc app xuống nền. SRS đã đủ, flow chỉ thiếu tham chiếu.',
  fix:'Thêm dòng "Lỗi: xem SRS UC-01 E1–E5, UC-03 A3–A4" dưới F1.1 và F1.2.',refs:['s142','s146','s235','s236','s42'],go:'add'}
],
 2:[
 {sev:'lech',title:'Nút xác nhận xoá tất cả: flow ghi "Xoá {n} việc", SRS MSG-12 ghi [Xoá]',
  body:'design/flow.md dòng 119 và quyết định "Xoá tất cả việc đã xong" chọn nút đỏ đặt tên theo kết quả ("Xoá 12 việc"). SRS MSG-12 chỉ có [Huỷ] [Xoá]. Theo CLAUDE.md, SRS thắng nên prototype dùng [Xoá].',
  fix:'Sửa MSG-12 trong SRS thành "[Huỷ] [Xoá {n} việc]" cho khớp quyết định, rồi đổi nút trên prototype.',refs:['f119','dc10','h255'],go:'xoa-tat-ca'},
 {sev:'thieu',title:'"Đã hoàn thành lúc {giờ}" không có mã MSG',
  body:'UC-05 A3 và PRD US AC02 yêu cầu dòng này dưới tiêu đề ở Chi tiết, nhưng mục 9 không có mã. Chưa nói việc xong từ ngày khác thì có ghi ngày không.',
  fix:'Thêm MSG-22 "Đã hoàn thành lúc {giờ}" (và biến thể có ngày nếu cần) vào SRS TN02 mục 9.',refs:['h108','q126','x_donetime'],go:'chi-tiet-xong'},
 {sev:'mo',title:'Tích ở Chi tiết có giữ 1 giây không, bỏ tích ở Chi tiết có báo MSG-11 không',
  body:'BR-13 nói "giữ 1 giây rồi rời danh sách", nhưng ở SCR-03 không có danh sách để rời. Điểm vào ghi "Ô tròn ở SCR-03 → UC-05 (A3) hoặc mở lại" mà không nói có toast MSG-11 khi mở lại. Prototype: đổi trạng thái ngay, không toast.',
  fix:'Ghi rõ trong UC-05 A3: đổi ngay, không giữ 1 giây; mở lại ở SCR-03 không hiện MSG-11.',refs:['h32','h108','h196','x_detailtick'],go:'chi-tiet-xong'},
 {sev:'mo',title:'5 giây chờ hoàn tác việc cuối của Hôm nay: danh sách hiện gì?',
  body:'UC-05 b5 và A4 nói màn trống MSG-16 hiện sau khi hết 5 giây. Trong 5 giây đó, việc đã rời danh sách nên danh sách rỗng mà chưa có màn trống. Prototype để trống vùng danh sách tới khi hết giờ.',
  fix:'Chốt: hiện MSG-16 ngay khi việc rời danh sách (snackbar vẫn còn để hoàn tác), hoặc giữ cách prototype.',refs:['h100','h109','f102','x_pendingempty'],go:'viec-cuoi'},
 {sev:'mo',title:'Flow F2.1 bước 4 bỏ mất nút "[Thêm việc]" của MSG-16',
  body:'flow.md dòng 102 chỉ trích "Bạn đã xong hết việc hôm nay!", còn SRS TN03 MSG-16 có thêm nút [Thêm việc]. Prototype theo SRS.',
  fix:'Thêm "+ [Thêm việc]" vào flow.md dòng 102.',refs:['f102','k296'],go:'viec-cuoi'},
 {sev:'mo',title:'PRD gọi snackbar là "Đã hoàn thành · Hoàn tác", SRS có thêm tiêu đề việc',
  body:'PRD §6 dòng 98 và AC04 viết snackbar "Đã hoàn thành". SRS MSG-10 là Đã hoàn thành "{tiêu đề, rút gọn 30 ký tự}" · Hoàn tác. Không mâu thuẫn, SRS chi tiết hơn; prototype theo SRS.',
  fix:'Không cần sửa; ghi chú để QA kiểm câu theo MSG-10.',refs:['q98','q118','h253'],go:'cho-hoan-tac'}
 ],
 3:[
 {sev:'lech',title:'Nút sắp xếp ghi tên có trong flow, không có trong SRS SCR-01',
  body:'flow.md F3.2 và quyết định "Sắp xếp: 1 nút ghi tên" muốn cách sắp xếp hiện thành chữ trên danh sách. SRS SCR-01 #1 chỉ có nút Tìm kiếm, Lọc, Cài đặt; sắp xếp chỉ nằm trong SCR-08. Prototype đặt nút "Theo hạn" ở đầu danh sách, chạm mở SCR-08.',
  fix:'Thêm thành phần "Nút sắp xếp (ghi tên cách đang dùng, mở SCR-08)" vào SRS TN03 SCR-01.',refs:['f137','ds9','k230','k244','x_sortbtn'],go:'sap-xep'},
 {sev:'mo',title:'BR-23 bỏ nhóm theo ngày: phần còn lại hiện dưới tiêu đề gì?',
  body:'Với Sắp tới thì rõ (bỏ nhóm từng ngày). Với Hôm nay và Tất cả (Có hạn / Không có hạn) chưa rõ có tính là "nhóm theo ngày" không, và phần còn lại có tiêu đề không. Prototype gộp thành 1 nhóm mang tên tab, giữ Quá hạn.',
  fix:'Ghi rõ trong BR-23: sau nhóm Quá hạn là 1 nhóm duy nhất, tên nhóm là gì.',refs:['k36','ds14','r153','x_sortgroup'],go:'theo-uu-tien'},
 {sev:'thieu',title:'Màn lỗi tải danh sách không có mã MSG',
  body:'UC-08 E1 có câu "Không tải được danh sách" + nút Thử lại nhưng mục 9 không có mã.',
  fix:'Thêm MSG-22 "Không tải được danh sách. [Thử lại]".',refs:['k122','x_loaderr'],go:'loi-tai'},
 {sev:'mo',title:'Chip lọc kèm ở Tìm kiếm mở ra gì?',
  body:'SCR-09 #2b chỉ ghi "Chips: Trạng thái, Nhãn, Ưu tiên… có Xoá lọc". Chưa nói chạm chip mở bottom sheet giống SCR-08 hay menu nhỏ. Prototype dùng menu nhỏ.',
  fix:'Chốt dạng chọn (menu nhỏ hoặc sheet) trong SRS SCR-09 #2b.',refs:['k254','x_smenu'],go:'loc-kem'},
 {sev:'mo',title:'Câu gợi ý ở Tìm kiếm: "Gõ để tìm" hay câu đầy đủ?',
  body:'SRS §4.2 ghi gợi ý "Gõ để tìm"; SCR-09 #2 và flow F3.3 ghi "Gõ để tìm trong tất cả việc, kể cả việc đã xong". Prototype dùng câu đầy đủ.',
  fix:'Sửa §4.2 dòng 72 cho khớp SCR-09 #2.',refs:['k72','k253','f145'],go:'chua-nhap'},
 {sev:'mo',title:'Có bộ lọc mà danh sách hết việc thì hiện MSG-19 hay MSG-16/17/18?',
  body:'Bảng 4.1: TRONG_DA_XONG là "danh sách không còn việc", LOC_KHONG_CO là "có bộ lọc, không việc nào khớp". Khi tab đã hết việc mà vẫn còn bộ lọc, cả hai đều đúng. Prototype ưu tiên TRONG_DA_XONG và ẩn chip.',
  fix:'Ghi rõ thứ tự ưu tiên trong SRS §4.1.',refs:['k65','k68','k231'],go:'loc-khong-co'}
 ]
};
const MATCHED_BY={
 1:[
 ['F1.1 bước 1–2: nút "+", bàn phím bật sẵn, mặc định theo danh sách, Lưu bật khi tiêu đề hợp lệ',['f52','f53','s121','s39','s301']],
 ['F1.1 bước 4: lưu xong ô nhập vẫn mở, việc khác danh sách → MSG-03 · Xem',['f55','s125','s132','p125','p129']],
 ['F1.1 bước 5: đóng khi còn chữ → bản nháp 12 giờ',['f56','s135','s38','p127']],
 ['F1.1 nhánh Mở rộng: tạo việc ngay nếu tiêu đề hợp lệ, chưa tạo nếu trống',['f58','s136','s40','s41']],
 ['F1.2: vuốt trái → nút Xoá, không hỏi xác nhận, Hoàn tác 5 giây, có lối thay thế ở menu ⋯',['f66','f67','f68','f70','s224','s42','p167','s418']],
 ['F1.3: ô tìm hoặc tạo nhãn, nhãn mới chọn sẵn, tự gán màu',['f78','f79','f80','s330','s134','dn10']],
 ['F1.4: tự lưu 500 ms, không nút Lưu, giữ tên cũ khi xoá trống',['f84','s40','s41','p151','p153']],
 ['F1.5: đổi tên inline + MSG-09, xoá nhãn có MSG-06 kèm số việc; Bản nháp khôi phục + MSG-21',['f88','f89','s339','s402','s349','s406']],
 ['Quyết định research (tạo việc, xoá, nhãn) khớp SRS',['dt9','dt10','dx9','dx10','dn9','dn10']]
],
 2:[
 ['F2.1: một chạm là xong, giữ 1 giây, chạm lại để huỷ, snackbar Hoàn tác 5 giây, không hộp xác nhận',['f99','f100','f101','h31','h32','h33','dh9','dh10','q114','q116','q118']],
 ['Vuốt phải > 40% có nền xanh chữ "Xong"; không áp dụng trong tab Đã xong',['h209','h195','f156']],
 ['Xong trễ: completed_at > hạn → cờ completed_late, mở lại thì xoá cờ',['h33','h219','dd11']],
 ['F2.2: tab Đã xong nhóm theo ngày, có số đếm, "Xong lúc", bỏ tích → MSG-11',['f110','f111','h35','h145','dd9','dd10','q134','q144']],
 ['Mở lại giữ hạn, ưu tiên, nhãn; hạn đã qua về nhóm Quá hạn',['h34','h153','q146']],
 ['F2.3: xác nhận kèm số việc, Hoàn tác 5 giây sau khi xoá; mục menu disabled khi trống',['f119','f120','h36','h188','dc11','q154','q156','f162']]
 ],
 3:[
 ['Hôm nay / Sắp tới / Tất cả nhóm đúng BR-19–21, nhóm rỗng không hiện, tiêu đề có số việc',['k31','k33','k34','r115','r127','r129','r131']],
 ['Badge Hôm nay đếm cả quá hạn, tối đa "99+"',['k40','r117','f157']],
 ['Nhóm Quá hạn thu gọn khi > 5 việc, nhớ theo tab',['k32','r188','f157']],
 ['Màn trống người mới, xong hết theo tab, lọc không ra, mỗi màn 1 nút',['k64','k65','k68','r119','r143']],
 ['F3.1: hàng chip luôn hiện, chip ghi tên giá trị, ✕ từng giá trị, "Xoá lọc", "Xem {n} việc" bấm được cả khi n = 0',['f132','f133','k231','k246','dl9','dl10','r141','f163']],
 ['Lọc HOẶC trong cùng loại, VÀ giữa nhãn và ưu tiên; nhớ riêng từng tab',['k37','r139','r145']],
 ['F3.3: màn riêng, 300 ms, bỏ dấu, nhóm Chưa xong / Đã xong, tô đậm, MSG-20 nhắc từ khoá; lọc kèm không nhớ khi đóng',['f145','f146','f149','k38','k39','dk9','dk10','dk11','dk12','r161','r163','r165','r167']]
 ]
};

  const TNS = { TN01: 1, TN02: 2, TN03: 3 };
  DF.REVIEW = {};
  Object.keys(TNS).forEach((tn) => { DF.REVIEW[tn] = { findings: FINDINGS_BY[TNS[tn]], matched: MATCHED_BY[TNS[tn]] }; });
  DF.REVIEW.SEV = { lech: 'Lệch', thieu: 'Thiếu', mo: 'Mơ hồ' };
})(typeof window !== 'undefined' ? window : globalThis);
