/* SINH TỰ ĐỘNG bởi scripts/build-prototype.py từ prototype/tn02-hoan-thanh-mo-lai.html. Không sửa tay.
   Dùng chung cho screens/*.html. Mỗi màn khai báo window.SCREEN = {id, title, tn, flow, states:{key:{label, why, refs, run, after}}}
   rồi nạp file này. Trong run() có thể gọi PRESET['tên-trạng-thái']() để dùng lại trạng thái mẫu của artifact. */
/* ============ Cấu hình: file này là engine chung cho TN02 và TN03 ============
   tn03-xem-loc-tim-kiem.html được sinh từ file này bằng cách đổi TN=2 → TN=3 (xem prototype/CLAUDE.md). */
const TN=(window.SCREEN&&window.SCREEN.tn)||2;
const CFG={
 0:{title:'Dayflow Prototype',h1:'Dayflow · Prototype',sub:'Một trang cho cả 3 tính năng: TN01 Quản lý task, TN02 Hoàn thành & mở lại, TN03 Xem, lọc & tìm kiếm. Chọn một bước ở cột trái để máy nhảy tới đúng màn; bật Truy nguồn để biết mỗi thành phần đến từ tài liệu nào, dòng nào.',
    hint:'Ngày giả lập: thứ Bảy 28/11/2026, 10:30. Chọn một bước ở cột trái hoặc bấm thử trực tiếp trên máy.',srs:'SRS',start:'Chọn một bước ở cột trái để bắt đầu.'},
 1:{title:'Dayflow TN01 Prototype',h1:'Dayflow · TN01 Quản lý task',sub:'Prototype bấm được cho luồng tạo, sửa, xoá việc và quản lý nhãn. Bật Truy nguồn để biết mỗi thành phần đến từ tài liệu nào, dòng nào.',
    hint:'Ngày giả lập: thứ Bảy 28/11/2026, 10:30. Vuốt trái một dòng việc để xoá.',srs:'SRS TN01',start:'Bấm "+" trên máy để bắt đầu.'},
 2:{title:'Dayflow TN02 Prototype',h1:'Dayflow · TN02 Hoàn thành & mở lại',sub:'Prototype bấm được cho luồng hoàn thành việc, hoàn tác, xem lại và mở lại ở tab Đã xong, dọn việc đã xong. Bật Truy nguồn để biết mỗi thành phần đến từ tài liệu nào, dòng nào.',
    hint:'Ngày giả lập: thứ Bảy 28/11/2026, 10:30. Chạm ô tròn hoặc vuốt phải một dòng việc để hoàn thành.',srs:'SRS TN02',start:'Chạm ô tròn của một việc trên máy để bắt đầu.'},
 3:{title:'Dayflow TN03 Prototype',h1:'Dayflow · TN03 Xem, lọc & tìm kiếm',sub:'Prototype bấm được cho danh sách Hôm nay · Sắp tới · Tất cả, các màn trống, lọc, sắp xếp và tìm kiếm. Bật Truy nguồn để biết mỗi thành phần đến từ tài liệu nào, dòng nào.',
    hint:'Ngày giả lập: thứ Bảy 28/11/2026, 10:30. Thử nút Lọc, nút Tìm kiếm và nút "Theo hạn" trên máy.',srs:'SRS TN03',start:'Bấm nút Lọc hoặc Tìm kiếm trên máy để bắt đầu.'}
}[TN];
const MULTI=TN===0; /* TN=0: một trang gộp TN01–TN03, có menu chọn luồng */
let curTN=MULTI?1:TN, curFlow=null;
if(document.getElementById('pageH1')){ document.title=CFG.title; document.getElementById('pageH1').textContent=CFG.h1; document.getElementById('pageSub').textContent=CFG.sub; document.getElementById('hint').textContent=CFG.hint; }

/* ============ Nguồn tài liệu ============ */
const DOCS={
  srs:{name:'SRS TN01',short:'SRS1',path:'doc/ba/srs/01-tn01-quan-ly-task.md'},
  srs2:{name:'SRS TN02',short:'SRS2',path:'doc/ba/srs/02-tn02-hoan-thanh-mo-lai.md'},
  srs3:{name:'SRS TN03',short:'SRS3',path:'doc/ba/srs/03-tn03-xem-loc-tim-kiem.md'},
  prd:{name:'PRD TN01',short:'PRD1',path:'doc/po/prd/01-tn01-quan-ly-task.md'},
  prd2:{name:'PRD TN02',short:'PRD2',path:'doc/po/prd/02-tn02-hoan-thanh-mo-lai.md'},
  prd3:{name:'PRD TN03',short:'PRD3',path:'doc/po/prd/03-tn03-xem-loc-tim-kiem.md'},
  flow:{name:'Flow đã chốt',short:'FLOW',path:'design/flow.md'},
  dtao:{name:'Quyết định · Tạo việc',short:'QĐ',path:'decisions/20261128-tao-viec-o-nhap-noi.md'},
  dxoa:{name:'Quyết định · Xoá việc',short:'QĐ',path:'decisions/20261128-xoa-viec-vuot-trai-hoan-tac.md'},
  dnhan:{name:'Quyết định · Nhãn',short:'QĐ',path:'decisions/20261128-nhan-o-tim-hoac-tao.md'},
  dht:{name:'Quyết định · Hoàn thành một chạm',short:'QĐ',path:'decisions/20261128-hoan-thanh-mot-cham.md'},
  ddx:{name:'Quyết định · Tab Đã xong',short:'QĐ',path:'decisions/20261128-tab-da-xong-nhom-theo-ngay.md'},
  dxt:{name:'Quyết định · Xoá tất cả đã xong',short:'QĐ',path:'decisions/20261128-xoa-tat-ca-da-xong.md'},
  dloc:{name:'Quyết định · Lọc hàng chip',short:'QĐ',path:'decisions/20261128-loc-hang-chip.md'},
  dsx:{name:'Quyết định · Sắp xếp nút ghi tên',short:'QĐ',path:'decisions/20261128-sap-xep-nut-ghi-ten.md'},
  dtk:{name:'Quyết định · Tìm kiếm màn riêng',short:'QĐ',path:'decisions/20261128-tim-kiem-man-rieng.md'},
  ui:{name:'Concept UI',short:'UI',path:'design/concept-ui/VISUAL_DIRECTION.md'},
  proto:{name:'Chưa có trong tài liệu',short:'CHƯA CÓ',path:'(prototype tự đặt — cần chốt)'}
};
/* key: [doc, dòng, mã, câu gốc] */
const T={
 s33:['srs',33,'BR-01','Tiêu đề bắt buộc, 1–200 ký tự sau khi bỏ khoảng trắng đầu và cuối; chỉ có khoảng trắng → coi là rỗng'],
 s34:['srs',34,'BR-02','Ghi chú tối đa 2.000 ký tự; đủ giới hạn → không nhập thêm được, bộ đếm chuyển đỏ'],
 s35:['srs',35,'BR-03','Hạn gồm ngày (bắt buộc khi đặt hạn) và giờ (tuỳ chọn). Không có giờ → hạn tính đến 23:59 ngày đó. Cho chọn ngày đã qua; việc tạo ra sẽ ở trạng thái quá hạn'],
 s36:['srs',36,'BR-04','Ưu tiên: Cao, Trung bình, Thấp, Không; mặc định Không'],
 s37:['srs',37,'BR-05','Nhãn: tối đa 3 nhãn mỗi việc, 20 nhãn trong app; tên 1–20 ký tự, không trùng (không phân biệt hoa thường). Mỗi nhãn có 1 màu chọn từ bảng 12 màu; nhãn mới tự nhận màu kế tiếp chưa dùng, đổi được ở SCR-06. Chip nhãn luôn hiện cả tên, không chỉ dựa vào màu'],
 s38:['srs',38,'BR-28','Bản nháp ô nhập tự điền lại khi mở SCR-02 trong 12 giờ kể từ lần sửa cuối. Quá 12 giờ → bản nháp chuyển vào Bản nháp lưu trữ, không tự điền nữa… giữ tối đa 20 bản'],
 s39:['srs',39,'BR-06','Giá trị mặc định khi tạo theo danh sách đang mở: Hôm nay → hạn hôm nay; Sắp tới → hạn ngày mai; Tất cả → không hạn; đang lọc theo đúng một nhãn → gán sẵn nhãn đó'],
 s40:['srs',40,'BR-07','Sửa ở màn chi tiết tự lưu 500 ms sau lần gõ cuối hoặc khi rời trường; không có nút Lưu. Việc mở từ "Mở rộng" khi chưa có tiêu đề hợp lệ thì chưa được tạo'],
 s41:['srs',41,'BR-08','Tiêu đề bị xoá rỗng khi rời màn chi tiết: việc đã tạo → khôi phục tiêu đề hợp lệ gần nhất, hiện MSG-02; việc chưa tạo → không tạo việc, giữ phần đã nhập thành bản nháp của SCR-02'],
 s42:['srs',42,'BR-09','Xoá việc: ẩn ngay, Hoàn tác trong 5 giây. Xoá vĩnh viễn khi hết 5 giây, khi có thao tác xoá khác, hoặc khi app chuyển xuống nền'],
 s43:['srs',43,'BR-10','Xoá nhãn: gỡ nhãn khỏi mọi việc, không xoá việc; phải xác nhận (MSG-06)'],
 s44:['srs',44,'BR-11','Mọi mốc giờ theo múi giờ thiết bị; mỗi việc lưu thời điểm tạo và sửa gần nhất'],
 s69:['srs',69,'QUA_HAN','Suy ra: CHUA_XONG và hạn < hiện tại; không lưu riêng · Ngày hạn màu đỏ, nằm trong nhóm Quá hạn'],
 s71:['srs',71,'DANG_XOA','Vừa bị xoá, còn trong 5 giây hoàn tác · Ẩn khỏi mọi danh sách; snackbar MSG-08'],
 s81:['srs',81,'§4.2','DANG_NHAP → DANG_NHAP : Lưu, ô nhập trống để ghi tiếp'],
 s82:['srs',82,'§4.2','DANG_NHAP → DONG_CO_NHAP : Đóng khi còn chữ'],
 s84:['srs',84,'§4.2','DONG_CO_NHAP → DANG_NHAP : Mở lại trong 12 giờ, điền bản nháp'],
 s85:['srs',85,'§4.2','DONG_CO_NHAP → DONG : Quá 12 giờ, bản nháp vào lưu trữ, BR-28'],
 s120:['srs',120,'UC-01 b1','Người dùng bấm nút "+"'],
 s121:['srs',121,'UC-01 b2','Mở SCR-02, bật bàn phím, điền giá trị mặc định theo BR-06 thành chip'],
 s122:['srs',122,'UC-01 b3','Gõ tiêu đề; tuỳ chọn chạm biểu tượng Hạn / Ưu tiên / Nhãn'],
 s123:['srs',123,'UC-01 b4','Kiểm tra BR-01; hợp lệ → bật nút Lưu'],
 s124:['srs',124,'UC-01 b5','Bấm Lưu hoặc phím Xong'],
 s125:['srs',125,'UC-01 b6','Lưu việc; thêm vào danh sách đang mở nếu khớp; xoá trắng ô nhập, giữ SCR-02 mở'],
 s126:['srs',126,'UC-01 b7','Vuốt xuống hoặc chạm ra ngoài để đóng SCR-02'],
 s132:['srs',132,'UC-01 A1','Việc mới không thuộc danh sách đang mở → lưu bình thường, hiện MSG-03 kèm nút "Xem" mở danh sách chứa việc'],
 s133:['srs',133,'UC-01 A2','Chạm biểu tượng Hạn → mở SCR-04; chọn xong quay lại bước 3, bàn phím bật lại'],
 s134:['srs',134,'UC-01 A3','Chạm biểu tượng Nhãn, gõ tên chưa có → SCR-05 hiện dòng "Tạo nhãn \'{tên}\'"; chạm → tạo và gán luôn'],
 s135:['srs',135,'UC-01 A4','Đóng SCR-02 khi đã gõ chữ → giữ bản nháp; mở lại trong 12 giờ thì điền lại, kèm nhãn "Bản nháp"; quá 12 giờ thì chuyển vào Bản nháp lưu trữ'],
 s136:['srs',136,'UC-01 A5','Chạm "Mở rộng" → sang SCR-03 với dữ liệu đã nhập. Tiêu đề hợp lệ → tạo việc ngay; tiêu đề trống → việc chưa được tạo cho tới lần tự lưu đầu tiên có tiêu đề hợp lệ'],
 s142:['srs',142,'UC-01 E1','Tiêu đề rỗng hoặc chỉ có khoảng trắng → nút Lưu disabled; bấm Xong trên bàn phím → rung nhẹ, hiện MSG-01'],
 s143:['srs',143,'UC-01 E2','Tiêu đề chạm 200 ký tự → không nhập thêm được; bộ đếm chuyển đỏ'],
 s144:['srs',144,'UC-01 E3','Việc đã có 3 nhãn → các nhãn khác trong SCR-05 disabled, hiện MSG-04'],
 s145:['srs',145,'UC-01 E4','App đã có 20 nhãn → không hiện dòng tạo nhãn mới, hiện MSG-05'],
 s146:['srs',146,'UC-01 E5','Lưu thất bại do bộ nhớ đầy → hiện MSG-07, giữ nội dung trong ô nhập'],
 s176:['srs',176,'UC-02 b1','Chạm vào một việc trong danh sách'],
 s179:['srs',179,'UC-02 b4','Tự lưu theo BR-07; cập nhật dòng "Sửa lúc …"'],
 s181:['srs',181,'UC-02 b6','Về danh sách; việc nằm đúng vị trí mới theo cách sắp xếp'],
 s187:['srs',187,'UC-02 A1','Tiêu đề bị xoá trống khi rời màn → khôi phục tiêu đề trước đó, hiện MSG-02 (BR-08)'],
 s188:['srs',188,'UC-02 A2','Đổi hạn làm việc rời danh sách đang xem → việc không còn trong danh sách, hiện MSG-03 kèm "Xem"'],
 s195:['srs',195,'UC-02 E1','Lưu thất bại → hiện MSG-07; trường đang sửa giữ nội dung để thử lại'],
 s224:['srs',224,'UC-03 b1','Vuốt trái trên dòng việc → lộ nút Xoá đỏ; hoặc ở SCR-03 chọn menu ⋯ → Xoá'],
 s226:['srs',226,'UC-03 b3','Chuyển việc sang DANG_XOA, ẩn khỏi danh sách, hiện snackbar MSG-08 với nút Hoàn tác'],
 s233:['srs',233,'UC-03 A1','Bấm Hoàn tác trong 5 giây → khôi phục về trạng thái và vị trí cũ, ẩn snackbar'],
 s234:['srs',234,'UC-03 A2','Xoá từ SCR-03 → đóng SCR-03, về danh sách rồi mới hiện snackbar'],
 s235:['srs',235,'UC-03 A3','Xoá việc khác khi snackbar còn → việc trước xoá vĩnh viễn; snackbar mới cho việc sau'],
 s236:['srs',236,'UC-03 A4','App chuyển xuống nền trong 5 giây → xoá vĩnh viễn ngay'],
 s242:['srs',242,'UC-04','Tiền điều kiện: Có ít nhất 1 nhãn'],
 s263:['srs',263,'UC-04 b1','Cài đặt → Nhãn'],
 s264:['srs',264,'UC-04 b2','Mở SCR-06: danh sách nhãn, mỗi dòng kèm số việc đang gắn'],
 s268:['srs',268,'UC-04 b6','Gỡ nhãn khỏi mọi việc, xoá nhãn (BR-10)'],
 s274:['srs',274,'UC-04 E1','Tên mới trùng nhãn khác → hiện MSG-09, không lưu'],
 s275:['srs',275,'UC-04 E2','Tên mới rỗng → khôi phục tên cũ khi rời ô'],
 s281:['srs',281,'Điểm vào','Nút "+" ở Hôm nay / Sắp tới / Tất cả → UC-01, SCR-02 · giá trị mặc định theo BR-06'],
 s283:['srs',283,'Điểm vào','Chạm vào một việc → UC-02, SCR-03 · từ mọi danh sách và kết quả tìm kiếm'],
 s284:['srs',284,'Điểm vào','Vuốt trái trên dòng việc → UC-03'],
 s286:['srs',286,'Điểm vào','Cài đặt → Nhãn → UC-04, SCR-06'],
 s287:['srs',287,'Điểm vào','Cài đặt → Bản nháp → SCR-10 · BR-28'],
 s291:['srs',291,'SCR-02','SCR-02 Thêm nhanh (bottom sheet)'],
 s295:['srs',295,'SCR-02 #1','Tiêu đề · BR-01; placeholder "Bạn cần làm gì?"; bộ đếm hiện khi ≥ 180 ký tự'],
 s296:['srs',296,'SCR-02 #2','Hạn · Icon lịch + chip · Mở SCR-04; đã chọn → chip "Hôm nay 17:00" có ✕'],
 s297:['srs',297,'SCR-02 #3','Ưu tiên · Icon cờ · Menu 4 mức (BR-04); đã chọn → cờ đổi theo mức, kèm chữ'],
 s298:['srs',298,'SCR-02 #4','Nhãn · Icon thẻ + chip · Mở SCR-05; chip nhãn đã gán, có ✕'],
 s299:['srs',299,'SCR-02 #5','Mở rộng · Sang SCR-03, mang theo dữ liệu đã nhập; thời điểm tạo việc theo UC-01 A5'],
 s300:['srs',300,'SCR-02 #6','Nhãn "Bản nháp" · Chỉ hiện khi đang điền lại bản nháp'],
 s301:['srs',301,'SCR-02 #7','Nút Lưu · Disabled đến khi BR-01 hợp lệ'],
 s303:['srs',303,'SCR-03','SCR-03 Chi tiết việc'],
 s307:['srs',307,'SCR-03 #1','Ô tròn hoàn thành · Hành vi ở SRS TN02; disabled khi việc chưa được tạo (UC-01 A5)'],
 s308:['srs',308,'SCR-03 #2','Tiêu đề · Text nhiều dòng · BR-01, BR-07, BR-08'],
 s309:['srs',309,'SCR-03 #3','Ghi chú · BR-02; placeholder "Thêm ghi chú"'],
 s310:['srs',310,'SCR-03 #4','Hạn · Mở SCR-04; trống → "Thêm hạn"'],
 s311:['srs',311,'SCR-03 #5','Ưu tiên · Dòng chọn · 4 mức'],
 s312:['srs',312,'SCR-03 #6','Nhãn · Dòng chip · Mở SCR-05'],
 s313:['srs',313,'SCR-03 #7','Thông tin · "Tạo lúc {ngày giờ} · Sửa lúc {ngày giờ}"; ẩn khi việc chưa được tạo'],
 s314:['srs',314,'SCR-03 #8','Menu ⋯ · Xoá (UC-03)'],
 s316:['srs',316,'SCR-04','SCR-04 Chọn hạn (bottom sheet)'],
 s320:['srs',320,'SCR-04 #1','Lối tắt · Hôm nay, Ngày mai, Cuối tuần (thứ Bảy), Tuần sau (thứ Hai)'],
 s321:['srs',321,'SCR-04 #2','Lịch tháng · Chọn ngày bất kỳ; ngày đã qua chọn được, hiện ghi chú "Việc sẽ hiện là quá hạn"'],
 s322:['srs',322,'SCR-04 #3','Thêm giờ · Toggle + time picker · Tắt mặc định; bật mới hiện chọn giờ'],
 s323:['srs',323,'SCR-04 #4','Bỏ hạn · Xoá hạn, chỉ hiện khi việc đang có hạn'],
 s324:['srs',324,'SCR-04 #5','Xong · Áp dụng và đóng'],
 s326:['srs',326,'SCR-05','SCR-05 Chọn nhãn (bottom sheet)'],
 s330:['srs',330,'SCR-05 #1','Ô tìm / tạo nhãn · Gõ để lọc; không khớp nhãn nào → dòng "Tạo nhãn \'{tên}\'"'],
 s331:['srs',331,'SCR-05 #2','Danh sách nhãn · Chọn tối đa 3 (BR-05); đủ 3 → các nhãn còn lại disabled, MSG-04'],
 s332:['srs',332,'SCR-05 #3','Xong · Áp dụng và đóng'],
 s334:['srs',334,'SCR-06','SCR-06 Quản lý nhãn'],
 s338:['srs',338,'SCR-06 #1','Danh sách nhãn · Tên + "{n} việc"; sắp theo tên'],
 s339:['srs',339,'SCR-06 #2','Đổi tên · Inline edit · BR-05; trùng → MSG-09'],
 s340:['srs',340,'SCR-06 #3','Xoá · Icon · MSG-06 xác nhận'],
 s341:['srs',341,'SCR-06 #4','Màn trống · "Chưa có nhãn. Nhãn được tạo khi bạn gán cho việc"'],
 s342:['srs',342,'SCR-06 #5','Màu nhãn · Bảng 12 màu · Chạm chấm màu đầu dòng để đổi (BR-05)'],
 s344:['srs',344,'SCR-10','SCR-10 Bản nháp lưu trữ'],
 s348:['srs',348,'SCR-10 #1','Danh sách bản nháp · Tiêu đề (hoặc "Không có tiêu đề"), các chip đã chọn, "Lưu lúc {ngày giờ}"; mới nhất trước (BR-28)'],
 s349:['srs',349,'SCR-10 #2','Khôi phục · Mở SCR-02 điền bản nháp; bản nháp rời khỏi lưu trữ. Ô nhập đang có bản nháp khác → MSG-21 hỏi thay thế'],
 s350:['srs',350,'SCR-10 #3','Xoá · Vuốt trái · Xoá ngay, có Hoàn tác 5 giây'],
 s351:['srs',351,'SCR-10 #4','Màn trống · "Không có bản nháp nào"'],
 s355:['srs',355,'Snackbar','Nằm phía trên nút "+", hiện 5 giây; gồm nội dung và nút "Hoàn tác". Mỗi lúc chỉ có một snackbar, snackbar mới thay snackbar cũ'],
 s397:['srs',397,'MSG-01','Vui lòng nhập tên công việc'],
 s398:['srs',398,'MSG-02','Tên công việc không được để trống, đã giữ tên cũ'],
 s399:['srs',399,'MSG-03','Đã thêm vào {Hôm nay / Sắp tới / Tất cả} · Xem'],
 s400:['srs',400,'MSG-04','Mỗi việc có tối đa 3 nhãn'],
 s401:['srs',401,'MSG-05','Bạn đã có 20 nhãn. Xoá bớt nhãn để tạo nhãn mới'],
 s402:['srs',402,'MSG-06','Xoá nhãn "{tên}"? Nhãn sẽ được gỡ khỏi {n} việc, các việc vẫn được giữ. [Huỷ] [Xoá nhãn]'],
 s403:['srs',403,'MSG-07','Không lưu được vì bộ nhớ thiết bị đã đầy. Vui lòng giải phóng dung lượng rồi thử lại'],
 s404:['srs',404,'MSG-08','Đã xoá "{tiêu đề, rút gọn 30 ký tự}" · Hoàn tác'],
 s405:['srs',405,'MSG-09','Nhãn này đã có'],
 s406:['srs',406,'MSG-21','Ô nhập đang có bản nháp khác. Thay bằng bản nháp này? Bản nháp hiện tại sẽ được chuyển vào lưu trữ. [Huỷ] [Thay thế]'],
 s418:['srs',418,'NFR','Accessibility: nút có nhãn cho trình đọc màn hình; mức ưu tiên không chỉ phân biệt bằng màu; vùng chạm ≥ 44 pt; xoá có thao tác thay thế cho vuốt'],
 p23:['prd',23,'§1.3','Tạo một việc trong ≤ 5 giây kể từ khi bấm "+".'],
 p48:['prd',48,'§3.2','Ngoài phạm vi: Màu và biểu tượng cho nhãn.'],
 p56:['prd',56,'§4.1','Chỉ tiêu đề là bắt buộc. Mọi chi tiết khác thêm lúc nào cũng được, không chặn nút Lưu.'],
 p64:['prd',64,'§4.3','Sửa đến đâu lưu đến đó; người dùng không bao giờ mất nội dung vì quên lưu.'],
 p68:['prd',68,'§4.4','Xoá một việc không hỏi "Bạn có chắc?" mà có Hoàn tác 5 giây. Chỉ hỏi xác nhận khi thao tác ảnh hưởng nhiều việc, ví dụ xoá nhãn.'],
 p119:['prd',119,'US1.1 AC01','Nút "+" luôn hiện ở Hôm nay, Sắp tới, Tất cả; bấm vào mở ô nhập với bàn phím bật sẵn.'],
 p121:['prd',121,'US1.1 AC02','Chỉ tiêu đề bắt buộc; lưu bằng nút Lưu hoặc phím Xong trên bàn phím.'],
 p123:['prd',123,'US1.1 AC03','Giá trị mặc định điền theo danh sách đang mở (mục 5) và hiện thành chip, bỏ được bằng ✕.'],
 p125:['prd',125,'US1.1 AC04','Lưu xong, ô nhập vẫn mở và trống để ghi việc tiếp theo.'],
 p127:['prd',127,'US1.1 AC05','Đóng ô nhập khi đã gõ chữ → giữ bản nháp cho lần mở sau.'],
 p129:['prd',129,'US1.1 AC06','Việc vừa tạo không thuộc danh sách đang xem → báo đã thêm vào danh sách nào, có nút Xem.'],
 p135:['prd',135,'US1.2 AC01','Trong ô nhập có nút chọn hạn, ưu tiên, nhãn; chọn xong quay lại ô nhập, bàn phím vẫn giữ.'],
 p137:['prd',137,'US1.2 AC02','Chọn hạn có lối tắt Hôm nay, Ngày mai, Cuối tuần, Tuần sau và lịch tháng; giờ là tuỳ chọn.'],
 p139:['prd',139,'US1.2 AC03','Gán nhãn chưa có → tạo luôn tại chỗ, không phải vào màn quản lý nhãn.'],
 p141:['prd',141,'US1.2 AC04','"Mở rộng" chuyển sang màn chi tiết, mang theo mọi thứ đã nhập.'],
 p149:['prd',149,'US2.1 AC01','Chạm vào việc mở màn chi tiết; sửa được mọi trường.'],
 p151:['prd',151,'US2.1 AC02','Tự lưu, không có nút Lưu; thời điểm sửa gần nhất hiện ở cuối màn.'],
 p153:['prd',153,'US2.1 AC03','Xoá trống tiêu đề rồi rời màn → giữ tiêu đề cũ và báo cho người dùng.'],
 p155:['prd',155,'US2.1 AC04','Đổi hạn làm việc rời danh sách đang xem → quay về danh sách thì việc không còn ở đó, có thông báo việc đã chuyển sang đâu.'],
 p163:['prd',163,'US3.1 AC01','Xoá bằng vuốt trái trên danh sách hoặc menu ⋯ ở màn chi tiết.'],
 p165:['prd',165,'US3.1 AC02','Xoá xong hiện "Đã xoá" kèm Hoàn tác trong 5 giây; hết 5 giây thì xoá vĩnh viễn.'],
 p167:['prd',167,'US3.1 AC03','Không hỏi xác nhận khi xoá một việc.'],
 p169:['prd',169,'US3.1 AC04','Hoàn tác đưa việc về đúng vị trí cũ, giữ nguyên mọi chi tiết.'],
 p177:['prd',177,'US4.1 AC01','Cài đặt → Nhãn liệt kê mọi nhãn kèm số việc đang gắn.'],
 p179:['prd',179,'US4.1 AC02','Đổi tên ngay trên danh sách; tên trùng thì báo lỗi, không lưu.'],
 p181:['prd',181,'US4.1 AC03','Xoá nhãn chỉ gỡ nhãn khỏi các việc, không xoá việc; hỏi xác nhận kèm số việc bị ảnh hưởng.'],
 p200:['prd',200,'§9 Rủi ro','Bản nháp ô nhập · Hiện nhãn "Bản nháp" nhỏ trong ô nhập'],
 p202:['prd',202,'§9 Rủi ro','Hạn ở ngày đã qua · Cho phép nhưng ghi chú "Việc sẽ hiện là quá hạn" khi chọn'],
 p209:['prd',209,'§10 Đã chốt','Nhãn có cần màu ở MVP không? → Đã chốt: Có màu ở MVP, bảng 12 màu (SRS BR-05).'],
 f52:['flow',52,'F1.1 b1','SCR-01 · Bấm "+" · Mở SCR-02, bàn phím bật sẵn, chip mặc định theo danh sách (BR-06)'],
 f53:['flow',53,'F1.1 b2','SCR-02 · Gõ tiêu đề · Nút Lưu bật khi hợp lệ (BR-01)'],
 f54:['flow',54,'F1.1 b3','SCR-02 → SCR-04 / SCR-05 · (Tuỳ chọn) chạm Hạn / Ưu tiên / Nhãn · Chọn xong quay về ô nhập, bàn phím giữ'],
 f55:['flow',55,'F1.1 b4','SCR-02 · Bấm Lưu hoặc Xong · Việc vào danh sách; ô nhập trống để ghi tiếp; khác danh sách → MSG-03 · Xem'],
 f56:['flow',56,'F1.1 b5','SCR-02 · Vuốt xuống / chạm ngoài · Đóng; còn chữ → giữ bản nháp 12 giờ (BR-28)'],
 f58:['flow',58,'F1.1 nhánh','"Mở rộng" → SCR-03 mang theo dữ liệu (UC-01 A5)'],
 f66:['flow',66,'F1.2 b1','SCR-01 · Vuốt trái dòng việc · Lộ nút Xoá đỏ'],
 f67:['flow',67,'F1.2 b2','SCR-01 · Bấm Xoá · Ẩn việc, snackbar MSG-08 · Hoàn tác (5 giây)'],
 f68:['flow',68,'F1.2 b3','SCR-01 · (Tuỳ chọn) bấm Hoàn tác · Việc về đúng vị trí cũ'],
 f70:['flow',70,'F1.2 thay thế','SCR-03 → menu ⋯ → Xoá → đóng SCR-03 rồi mới hiện snackbar'],
 f78:['flow',78,'F1.3 b1','SCR-05 · Gõ vài chữ · Lọc nhãn có sẵn'],
 f79:['flow',79,'F1.3 b2','SCR-05 · Không khớp → chạm "Tạo nhãn "{tên}"" · Tạo nhãn, tự gán màu kế tiếp, chọn sẵn'],
 f80:['flow',80,'F1.3 b3','SCR-05 · Bấm Xong · Về ô nhập / SCR-03 với chip nhãn'],
 f84:['flow',84,'F1.4','Chạm việc → SCR-03 → sửa trường nào lưu trường đó sau 500 ms (BR-07) → Quay lại. Xoá trống tiêu đề → giữ tên cũ, MSG-02. Đổi hạn làm việc rời danh sách → MSG-03.'],
 f88:['flow',88,'F1.5','Cài đặt → Nhãn (SCR-06): đổi tên inline (trùng → MSG-09), đổi màu bằng chấm màu, xoá có MSG-06 kèm số việc.'],
 f89:['flow',89,'F1.5','Cài đặt → Bản nháp (SCR-10): chạm để khôi phục vào SCR-02 (đang có bản nháp khác → MSG-21), vuốt trái để xoá có Hoàn tác.'],
 dt9:['dtao',9,'Quyết định','SCR-02 là bottom sheet: ô tiêu đề nổi trên bàn phím, hàng icon Hạn · Ưu tiên · Nhãn · Mở rộng ngay dưới.'],
 dt10:['dtao',10,'Quyết định','Lưu xong ô nhập vẫn mở và trống, bàn phím giữ nguyên, có MSG-03 khi việc rơi sang danh sách khác.'],
 dx9:['dxoa',9,'Quyết định','Vuốt trái lộ nút Xoá đỏ, bấm mới xoá (2 nhịp, tránh vuốt lỡ tay).'],
 dx10:['dxoa',10,'Quyết định','Không hỏi xác nhận khi xoá 1 việc; snackbar MSG-08 có Hoàn tác 5 giây (BR-09).'],
 dn9:['dnhan',9,'Quyết định','SCR-05 có 1 ô gõ để lọc; không khớp → dòng riêng "Tạo nhãn "{tên}"".'],
 dn10:['dnhan',10,'Quyết định','Nhãn vừa tạo được chọn sẵn.'],
 u54:['ui',54,'Nút primary','Primary action · Ink / white · Circle or capsule, no border · 56–64 circle; text button >=48 high'],
 u61:['ui',61,'Control','Checkboxes and completion controls: rounded outline, clear checkmark and accessible state'],
 u69:['ui',69,'Task row','Leading circular completion control + left-aligned title and metadata + optional status pill… radius 16, padding 16'],
 u77:['ui',77,'Navigation','Floating bottom navigation capsule, 64–80 high, radius 32–40… Dark circular active item with white icon'],
 x_settings:['proto',0,'Chưa có SCR','Màn Cài đặt chỉ được nhắc dưới dạng "Cài đặt → Nhãn", "Cài đặt → Bản nháp"; không có mã SCR, không có mô tả.'],
 x_palette:['proto',0,'Chưa định nghĩa','Bảng 12 màu nhãn chưa có giá trị. Prototype tạm dùng 12 màu pastel theo concept UI.'],
 x_draftdel:['proto',0,'Chưa có MSG','Xoá bản nháp có Hoàn tác 5 giây nhưng không có mã MSG cho snackbar. Prototype tạm ghi "Đã xoá bản nháp · Hoàn tác".'],
 x_weekend:['proto',0,'Mơ hồ','"Cuối tuần (thứ Bảy)" khi hôm nay đã là thứ Bảy hoặc Chủ nhật: chưa rõ chọn ngày nào. Prototype: thứ Bảy → hôm nay; Chủ nhật → thứ Bảy tuần sau.'],
 /* ---- SRS TN02 ---- */
 h31:['srs2',31,'BR-12','Đánh dấu xong bằng: ô tròn trên dòng việc, vuốt phải quá 40% chiều rộng dòng, hoặc ô tròn ở SCR-03'],
 h32:['srs2',32,'BR-13','Sau khi tích: ô tròn đầy, tiêu đề gạch ngang, rung nhẹ; việc ở lại danh sách 1 giây rồi mới rời. Tích lại trong 1 giây này → huỷ, không ghi gì'],
 h33:['srs2',33,'BR-14','Việc rời danh sách → lưu DA_XONG, ghi completed_at, hiện snackbar MSG-10 với Hoàn tác 5 giây. Việc có hạn mà completed_at > hạn → ghi completed_late = true (xong trễ); mở lại thì xoá cờ này'],
 h34:['srs2',34,'BR-15','Hoàn tác hoặc mở lại → CHUA_XONG, xoá completed_at; giữ nguyên hạn, ưu tiên, nhãn. Hạn đã qua → hiện như QUA_HAN'],
 h35:['srs2',35,'BR-16','Tab Đã xong sắp xếp theo completed_at giảm dần, nhóm theo ngày: Hôm nay, Hôm qua, {thứ, dd/mm}'],
 h36:['srs2',36,'BR-17','"Xoá tất cả việc đã xong" xoá mọi việc DA_XONG; phải xác nhận (MSG-12), sau đó có Hoàn tác 5 giây (MSG-13)'],
 h37:['srs2',37,'BR-18','Mỗi lúc chỉ một snackbar; thao tác mới chốt thao tác trước đó (giống BR-09)'],
 h57:['srs2',57,'DANG_HOAN_THANH','Trong 1 giây sau khi tích · Ô tròn đầy, tiêu đề gạch ngang, vẫn ở vị trí cũ'],
 h58:['srs2',58,'CHO_HOAN_TAC','Đã rời danh sách, snackbar còn · Đã lưu DA_XONG; snackbar MSG-10'],
 h59:['srs2',59,'DA_XONG','Hết thời gian hoàn tác · Chỉ hiện trong tab Đã xong và kết quả tìm kiếm'],
 h96:['srs2',96,'UC-05 b1','Tích ô tròn hoặc vuốt phải trên dòng việc'],
 h98:['srs2',98,'UC-05 b3','Sau 1 giây: lưu DA_XONG, ghi completed_at, việc rời danh sách'],
 h99:['srs2',99,'UC-05 b4','Hiện snackbar MSG-10 với Hoàn tác (BR-14)'],
 h100:['srs2',100,'UC-05 b5','Hết 5 giây: ẩn snackbar, cập nhật badge và màn trống nếu cần'],
 h106:['srs2',106,'UC-05 A1','Tích lại trong 1 giây · Huỷ thao tác, không lưu, không hiện snackbar'],
 h107:['srs2',107,'UC-05 A2','Bấm Hoàn tác trong 5 giây · Về CHUA_XONG, xoá completed_at, việc về đúng vị trí cũ'],
 h108:['srs2',108,'UC-05 A3','Tích ở SCR-03 · Ở lại SCR-03, hiện "Đã hoàn thành lúc {giờ}"; không hiện snackbar vì bỏ tích được ngay tại màn'],
 h109:['srs2',109,'UC-05 A4','Việc cuối cùng của Hôm nay · Sau bước 5 hiện màn trống chúc mừng (SRS TN03, MSG-16)'],
 h110:['srs2',110,'UC-05 A5','Hoàn thành việc khác khi snackbar còn · Việc trước chốt DA_XONG; snackbar mới cho việc sau (BR-18)'],
 h116:['srs2',116,'UC-05 E1','Lưu thất bại · Hoàn nguyên giao diện về CHUA_XONG, hiện MSG-07'],
 h143:['srs2',143,'UC-06 b2','Hiện SCR-07 theo BR-16'],
 h144:['srs2',144,'UC-06 b3','Bỏ tích ô tròn của một việc'],
 h145:['srs2',145,'UC-06 b4','Chuyển CHUA_XONG theo BR-15, việc rời SCR-07, hiện MSG-11'],
 h151:['srs2',151,'UC-06 A1','Chưa có việc nào xong · Màn trống MSG-14'],
 h152:['srs2',152,'UC-06 A2','Chạm vào việc · Mở SCR-03; sửa được, không đổi trạng thái'],
 h153:['srs2',153,'UC-06 A3','Hạn của việc mở lại đã qua · Việc hiện ở nhóm Quá hạn; MSG-11 nêu "Hôm nay"'],
 h135:['srs2',135,'UC-06 sơ đồ','Vuốt trái → Xoá như UC-03 của TN01'],
 h178:['srs2',178,'UC-07 b1','SCR-07 → menu ⋯ → "Xoá tất cả việc đã xong"'],
 h179:['srs2',179,'UC-07 b2','Hiện MSG-12 với số việc'],
 h181:['srs2',181,'UC-07 b4','Ẩn toàn bộ, hiện MSG-13 với Hoàn tác; hết 5 giây xoá vĩnh viễn (BR-17)'],
 h187:['srs2',187,'UC-07 A1','Bấm Hoàn tác · Hiện lại toàn bộ việc như trước'],
 h188:['srs2',188,'UC-07 A2','Không có việc nào · Mục menu disabled'],
 h195:['srs2',195,'Điểm vào','Vuốt phải trên dòng việc → UC-05 · Không áp dụng trong tab Đã xong'],
 h196:['srs2',196,'Điểm vào','Ô tròn ở SCR-03 → UC-05 (A3) hoặc mở lại'],
 h197:['srs2',197,'Điểm vào','Tab "Đã xong" → UC-06, SCR-07'],
 h206:['srs2',206,'Dòng việc #1','Ô tròn · Vùng chạm ≥ 44 pt, tách khỏi vùng mở việc; viền theo mức ưu tiên kèm biểu tượng cờ'],
 h207:['srs2',207,'Dòng việc #2','Tiêu đề · Tối đa 2 dòng, cắt bằng "…"'],
 h208:['srs2',208,'Dòng việc #3','Dòng phụ · Hạn (đỏ nếu quá hạn), tối đa 3 chip nhãn, biểu tượng ghi chú nếu có'],
 h209:['srs2',209,'Dòng việc #4','Vuốt phải · Nền xanh, chữ "Xong"; quá 40% thì hoàn thành (BR-12)'],
 h210:['srs2',210,'Dòng việc #5','Vuốt trái · Nền đỏ, chữ "Xoá" (SRS TN01)'],
 h211:['srs2',211,'Dòng việc #6','Chạm vùng còn lại · Mở SCR-03'],
 h213:['srs2',213,'SCR-07','SCR-07 Đã xong'],
 h217:['srs2',217,'SCR-07 #1','Header · "Đã xong" + menu ⋯ ("Xoá tất cả việc đã xong")'],
 h218:['srs2',218,'SCR-07 #2','Tiêu đề nhóm · Hôm nay / Hôm qua / {thứ, dd/mm} + số việc'],
 h219:['srs2',219,'SCR-07 #3','Dòng việc đã xong · Ô tròn đầy, tiêu đề gạch ngang màu phụ, "Xong lúc {giờ}"; việc xong trễ có thêm nhãn "Xong trễ" (BR-14); bỏ tích → UC-06'],
 h220:['srs2',220,'SCR-07 #4','Màn trống · MSG-14'],
 h253:['srs2',253,'MSG-10','Đã hoàn thành "{tiêu đề, rút gọn 30 ký tự}" · Hoàn tác'],
 h254:['srs2',254,'MSG-11','Đã chuyển về {Hôm nay / Sắp tới / Tất cả}'],
 h255:['srs2',255,'MSG-12','Xoá {n} việc đã hoàn thành? Bạn có 5 giây để hoàn tác. [Huỷ] [Xoá]'],
 h256:['srs2',256,'MSG-13','Đã xoá {n} việc · Hoàn tác'],
 h257:['srs2',257,'MSG-14','Chưa có việc nào hoàn thành. Việc bạn làm xong sẽ hiện ở đây'],
 h266:['srs2',266,'NFR','Chuyển động: Tôn trọng cài đặt giảm chuyển động của hệ thống: bỏ hiệu ứng, giữ thay đổi trạng thái'],
 h267:['srs2',267,'NFR','Dữ liệu: Không mất trạng thái khi app bị tắt trong lúc chờ hoàn tác: đã qua 1 giây thì đã lưu DA_XONG'],
 h271:['srs2',271,'NFR','Accessibility: Trình đọc màn hình đọc "Đánh dấu hoàn thành {tiêu đề}"; có hành động thay thế cho vuốt; trạng thái xong không chỉ báo bằng màu'],
 /* ---- SRS TN03 ---- */
 k31:['srs3',31,'BR-19','Hôm nay = việc CHUA_XONG có hạn ≤ cuối ngày hôm nay. Nhóm: Quá hạn (hạn < hiện tại), Hôm nay'],
 k32:['srs3',32,'BR-29','Thu gọn nhóm Quá hạn ở Hôm nay và Tất cả: chạm tiêu đề nhóm để thu gọn, mở rộng. Mặc định mở khi nhóm có ≤ 5 việc, thu gọn khi > 5; người dùng đã chạm thì nhớ lựa chọn cho tab đó. Khi thu gọn, tiêu đề vẫn hiện số việc quá hạn'],
 k33:['srs3',33,'BR-20','Sắp tới = việc CHUA_XONG có hạn từ ngày mai. Nhóm theo từng ngày trong 7 ngày, còn lại vào "Sau này"'],
 k34:['srs3',34,'BR-21','Tất cả = mọi việc CHUA_XONG. Nhóm: Quá hạn, Có hạn, Không có hạn'],
 k35:['srs3',35,'BR-22','Sắp xếp mặc định (Theo hạn): hạn tăng dần → ưu tiên Cao trước → tạo trước. Việc có giờ đứng trước việc không có giờ trong cùng ngày'],
 k36:['srs3',36,'BR-23','Sắp xếp khác: Theo ưu tiên (Cao → Không, rồi theo hạn), Mới tạo trước. Khi dùng, bỏ nhóm theo ngày, giữ nhóm Quá hạn'],
 k37:['srs3',37,'BR-24','Lọc: nhiều nhãn là HOẶC, nhiều mức ưu tiên là HOẶC, giữa nhãn và ưu tiên là VÀ. Bộ lọc và cách sắp xếp nhớ riêng từng danh sách'],
 k38:['srs3',38,'BR-25','Tìm kiếm trong tiêu đề, ghi chú, tên nhãn; bỏ dấu và hoa thường ở cả hai phía; chạy sau 300 ms kể từ lần gõ cuối; từ khoá tối thiểu 1 ký tự'],
 k39:['srs3',39,'BR-26','Kết quả tìm: nhóm "Chưa xong" trước, "Đã xong" sau; trong nhóm sắp theo BR-22. Không áp dụng bộ lọc của danh sách; SCR-09 có bộ lọc riêng: Trạng thái (Tất cả, Chưa xong, Đã xong), Nhãn, Ưu tiên… Bộ lọc tìm kiếm không được nhớ khi đóng SCR-09'],
 k40:['srs3',40,'BR-27','Danh sách tính lại khi: qua 00:00, app trở lại nền trước, có thay đổi dữ liệu. Badge Hôm nay = số việc theo BR-19, tối đa "99+"'],
 k63:['srs3',63,'DANG_TAI','Đang đọc dữ liệu · Skeleton 3 dòng; chỉ hiện nếu quá 300 ms'],
 k64:['srs3',64,'TRONG_LAN_DAU','App chưa từng có việc nào · MSG-15 + nút "Thêm việc đầu tiên"'],
 k65:['srs3',65,'TRONG_DA_XONG','Danh sách không còn việc, đã từng có · Hôm nay: MSG-16; Sắp tới: MSG-17; Tất cả: MSG-18'],
 k66:['srs3',66,'CO_DU_LIEU','Có ≥ 1 việc · Danh sách theo nhóm'],
 k67:['srs3',67,'DANG_LOC','Có bộ lọc, còn việc khớp · Thanh chip bộ lọc + danh sách'],
 k68:['srs3',68,'LOC_KHONG_CO','Có bộ lọc, không việc nào khớp · MSG-19 + nút "Xoá lọc"'],
 k72:['srs3',72,'§4.2','CHUA_NHAP (gợi ý "Gõ để tìm") → DANG_TIM → CO_KET_QUA hoặc KHONG_CO_KET_QUA (MSG-20)'],
 k104:['srs3',104,'UC-08 b2','Mở SCR-01 ở tab Hôm nay, đọc việc theo BR-19'],
 k105:['srs3',105,'UC-08 b3','Hiện nhóm Quá hạn (nếu có), nhóm Hôm nay; cập nhật badge (BR-27)'],
 k107:['srs3',107,'UC-08 b5','Hiện danh sách theo BR-20 hoặc BR-21, áp bộ lọc đã nhớ của tab đó'],
 k113:['srs3',113,'UC-08 A1','Chưa từng có việc · TRONG_LAN_DAU: MSG-15, nút mở SCR-02'],
 k114:['srs3',114,'UC-08 A2','Danh sách hết việc · TRONG_DA_XONG theo tab (MSG-16, 17, 18)'],
 k116:['srs3',116,'UC-08 A4','Tab có bộ lọc đã nhớ · Hiện thanh chip bộ lọc ngay khi vào tab'],
 k122:['srs3',122,'UC-08 E1','Đọc dữ liệu thất bại · Màn lỗi "Không tải được danh sách" + nút Thử lại'],
 k152:['srs3',152,'UC-09 b1','Bấm nút Lọc ở header'],
 k153:['srs3',153,'UC-09 b2','Mở SCR-08 với giá trị đang áp dụng'],
 k154:['srs3',154,'UC-09 b3','Chọn nhãn, mức ưu tiên, cách sắp xếp'],
 k155:['srs3',155,'UC-09 b4','Cập nhật số việc khớp trên nút "Xem {n} việc"'],
 k157:['srs3',157,'UC-09 b6','Đóng SCR-08, hiện thanh chip, lọc danh sách theo BR-24, lưu bộ lọc cho tab'],
 k163:['srs3',163,'UC-09 A1','Bấm ✕ trên một chip · Bỏ giá trị đó, lọc lại ngay'],
 k164:['srs3',164,'UC-09 A2','Bấm "Xoá lọc" · Bỏ mọi bộ lọc; cách sắp xếp giữ nguyên'],
 k165:['srs3',165,'UC-09 A3','Không việc nào khớp · LOC_KHONG_CO: MSG-19'],
 k166:['srs3',166,'UC-09 A4','Tạo việc khi đang lọc theo nhãn · Đang lọc đúng một nhãn → việc mới gán sẵn nhãn đó; đang lọc từ 2 nhãn → không gán sẵn nhãn nào (BR-06)'],
 k167:['srs3',167,'UC-09 A5','Chưa có nhãn nào · Mục Nhãn trong SCR-08 hiện "Chưa có nhãn"'],
 k198:['srs3',198,'UC-10 b1','Bấm nút Tìm kiếm ở header'],
 k199:['srs3',199,'UC-10 b2','Mở SCR-09, bật bàn phím'],
 k201:['srs3',201,'UC-10 b4','Sau 300 ms, tìm theo BR-25, hiện kết quả theo BR-26, tô đậm phần khớp'],
 k203:['srs3',203,'UC-10 b6','Mở SCR-03; quay lại thì giữ nguyên từ khoá và vị trí cuộn'],
 k209:['srs3',209,'UC-10 A1','Không có kết quả · MSG-20'],
 k210:['srs3',210,'UC-10 A2','Khớp ở ghi chú hoặc nhãn, không khớp tiêu đề · Dòng phụ hiện đoạn ghi chú hoặc chip nhãn có phần khớp'],
 k211:['srs3',211,'UC-10 A3','Xoá hết từ khoá · Về CHUA_NHAP'],
 k212:['srs3',212,'UC-10 A4','Sửa hoặc hoàn thành việc từ kết quả · Kết quả cập nhật tại chỗ'],
 k218:['srs3',218,'Điểm vào','Mở app → UC-08, tab Hôm nay · Luôn vào Hôm nay, không nhớ tab lần trước'],
 k219:['srs3',219,'Điểm vào','Tab bar → UC-08 · Hôm nay · Sắp tới · Tất cả · Đã xong (TN02)'],
 k220:['srs3',220,'Điểm vào','Nút Lọc ở header → UC-09, SCR-08 · Có chấm báo khi đang lọc'],
 k221:['srs3',221,'Điểm vào','Nút Tìm kiếm ở header → UC-10, SCR-09'],
 k226:['srs3',226,'SCR-01','SCR-01 Danh sách việc'],
 k230:['srs3',230,'SCR-01 #1','Header · Tên tab + ngày hôm nay (ở Hôm nay); nút Tìm kiếm, Lọc, Cài đặt'],
 k231:['srs3',231,'SCR-01 #2','Thanh chip bộ lọc · Chỉ hiện khi DANG_LOC hoặc LOC_KHONG_CO; mỗi chip có ✕; cuối thanh là "Xoá lọc"'],
 k232:['srs3',232,'SCR-01 #3','Tiêu đề nhóm · Tên nhóm + số việc; nhóm Quá hạn chữ đỏ kèm biểu tượng và mũi tên thu gọn, mở rộng (BR-29)'],
 k234:['srs3',234,'SCR-01 #5','Nút "+" · Mở SCR-02 (SRS TN01); luôn nổi trên danh sách'],
 k235:['srs3',235,'SCR-01 #6','Màn trống · Theo trạng thái mục 4.1'],
 k236:['srs3',236,'SCR-01 #7','Tab bar · Hôm nay (có badge), Sắp tới, Tất cả, Đã xong'],
 k238:['srs3',238,'SCR-08','SCR-08 Bộ lọc & sắp xếp (bottom sheet)'],
 k242:['srs3',242,'SCR-08 #1','Nhãn · Chip chọn nhiều · Mọi nhãn hiện có; chưa có nhãn → "Chưa có nhãn"'],
 k243:['srs3',243,'SCR-08 #2','Ưu tiên · Chip chọn nhiều · Cao, Trung bình, Thấp, Không'],
 k244:['srs3',244,'SCR-08 #3','Sắp xếp · Radio · Theo hạn (mặc định), Theo ưu tiên, Mới tạo trước'],
 k245:['srs3',245,'SCR-08 #4','Đặt lại · Bỏ chọn nhãn và ưu tiên, sắp xếp về mặc định'],
 k246:['srs3',246,'SCR-08 #5','"Xem {n} việc" · n cập nhật theo lựa chọn; n = 0 vẫn bấm được'],
 k248:['srs3',248,'SCR-09','SCR-09 Tìm kiếm'],
 k252:['srs3',252,'SCR-09 #1','Ô tìm kiếm · Placeholder "Tìm việc, ghi chú, nhãn"; nút ✕ xoá từ khoá; nút Huỷ đóng màn'],
 k253:['srs3',253,'SCR-09 #2','Gợi ý ban đầu · "Gõ để tìm trong tất cả việc, kể cả việc đã xong"'],
 k254:['srs3',254,'SCR-09 #2b','Lọc kèm · Chips · Trạng thái, Nhãn, Ưu tiên ngay dưới ô tìm (BR-26); có "Xoá lọc"'],
 k255:['srs3',255,'SCR-09 #3','Nhóm "Chưa xong" · Dòng việc dùng chung; tô đậm phần khớp'],
 k256:['srs3',256,'SCR-09 #4','Nhóm "Đã xong" · Dòng việc đã xong (SRS TN02)'],
 k257:['srs3',257,'SCR-09 #5','Không có kết quả · MSG-20'],
 k295:['srs3',295,'MSG-15','Bắt đầu bằng một việc nhỏ. Ghi lại việc bạn cần làm hôm nay. [Thêm việc đầu tiên]'],
 k296:['srs3',296,'MSG-16','Bạn đã xong hết việc hôm nay! [Thêm việc]'],
 k297:['srs3',297,'MSG-17','Chưa có việc nào sắp tới. [Thêm việc]'],
 k298:['srs3',298,'MSG-18','Không còn việc nào đang chờ. [Thêm việc]'],
 k299:['srs3',299,'MSG-19','Không có việc nào khớp bộ lọc. [Xoá lọc]'],
 k300:['srs3',300,'MSG-20','Không tìm thấy việc nào cho "{từ khoá}". Thử từ khoá khác hoặc kiểm tra chính tả'],
 k312:['srs3',312,'NFR','Accessibility: Tiêu đề nhóm là heading cho trình đọc màn hình; badge được đọc thành "{n} việc hôm nay"; nhóm Quá hạn không chỉ phân biệt bằng màu; hỗ trợ cỡ chữ hệ thống'],
 /* ---- PRD TN02 ---- */
 q112:['prd2',112,'AC01','Ô tròn hiện ở mọi dòng việc trong Hôm nay, Sắp tới, Tất cả và kết quả tìm kiếm.'],
 q114:['prd2',114,'AC02','Tích ô tròn hoặc vuốt phải quá ngưỡng → tiêu đề gạch ngang, rung nhẹ, việc rời danh sách sau 1 giây.'],
 q116:['prd2',116,'AC03','Tích lại trong 1 giây đầu → huỷ, việc giữ nguyên, không hiện snackbar.'],
 q118:['prd2',118,'AC04','Việc rời danh sách → snackbar "Đã hoàn thành" kèm Hoàn tác trong 5 giây.'],
 q124:['prd2',124,'AC01','Ô tròn ở màn chi tiết hoạt động như trên danh sách, nhưng người dùng vẫn ở lại màn chi tiết.'],
 q126:['prd2',126,'AC02','Màn chi tiết hiện "Đã hoàn thành lúc {giờ}" ngay dưới tiêu đề.'],
 q134:['prd2',134,'AC01','Tab Đã xong nhóm theo ngày hoàn thành, mới nhất ở trên; mỗi nhóm có số lượng.'],
 q136:['prd2',136,'AC02','Mỗi dòng có ô tròn đầy, tiêu đề gạch ngang màu nhạt, giờ hoàn thành.'],
 q138:['prd2',138,'AC03','Chưa có việc nào xong → màn trống giải thích việc xong sẽ hiện ở đây.'],
 q144:['prd2',144,'AC01','Bỏ tích ô tròn → việc về CHUA_XONG, rời tab Đã xong, báo đã chuyển về danh sách nào.'],
 q146:['prd2',146,'AC02','Hạn, ưu tiên, nhãn giữ nguyên; hạn đã qua thì việc hiện ở nhóm Quá hạn.'],
 q154:['prd2',154,'AC01','Menu ⋯ ở tab Đã xong có "Xoá tất cả việc đã xong", chỉ bật khi có ít nhất 1 việc.'],
 q156:['prd2',156,'AC02','Hỏi xác nhận kèm số việc; xác nhận xong có Hoàn tác 5 giây.'],
 q158:['prd2',158,'AC03','Xoá một việc đã xong bằng vuốt trái như ở TN01.'],
 q98:['prd2',98,'§6 Luồng','Việc rời danh sách sau 1 giây; snackbar "Đã hoàn thành · Hoàn tác"'],
 /* ---- PRD TN03 ---- */
 r115:['prd3',115,'UC1 AC01','Mở app vào Hôm nay: nhóm Quá hạn ở trên (nếu có), rồi nhóm Hôm nay.'],
 r117:['prd3',117,'UC1 AC02','Tab Hôm nay có badge số việc chưa xong, kể cả quá hạn.'],
 r119:['prd3',119,'UC1 AC03','Hết việc → màn trống chúc mừng kèm nút thêm việc; người dùng mới → màn trống hướng dẫn tạo việc đầu tiên.'],
 r127:['prd3',127,'AC01','Sắp tới nhóm theo từng ngày trong 7 ngày tới, sau đó là nhóm Sau này.'],
 r129:['prd3',129,'AC02','Tất cả gồm cả việc không có hạn, nhóm: Quá hạn, Có hạn, Không có hạn.'],
 r131:['prd3',131,'AC03','Mỗi tiêu đề nhóm có số việc; nhóm rỗng không hiện.'],
 r139:['prd3',139,'UC2 AC01','Lọc theo nhãn và theo mức ưu tiên, chọn được nhiều giá trị.'],
 r141:['prd3',141,'UC2 AC02','Khi đang lọc, chip bộ lọc luôn hiện trên đầu danh sách kèm "Xoá lọc".'],
 r143:['prd3',143,'UC2 AC03','Lọc không ra việc nào → màn trống nói rõ do bộ lọc, có nút Xoá lọc.'],
 r145:['prd3',145,'UC2 AC04','Bộ lọc được nhớ riêng cho từng danh sách, kể cả khi đóng app.'],
 r151:['prd3',151,'AC01','Sắp xếp: Theo hạn (mặc định), Theo ưu tiên, Mới tạo trước.'],
 r153:['prd3',153,'AC02','Chọn cách khác Theo hạn thì bỏ nhóm theo ngày, chỉ giữ nhóm Quá hạn.'],
 r161:['prd3',161,'UC3 AC01','Tìm trong tiêu đề, ghi chú và tên nhãn; không phân biệt hoa thường, có dấu hay không dấu.'],
 r163:['prd3',163,'UC3 AC02','Kết quả cập nhật khi đang gõ, gồm cả việc đã xong và tách thành nhóm riêng.'],
 r165:['prd3',165,'UC3 AC03','Từ khoá khớp được tô đậm trong kết quả.'],
 r167:['prd3',167,'UC3 AC04','Không có kết quả → nói rõ không tìm thấy, gợi ý kiểm tra từ khoá.'],
 r188:['prd3',188,'§9 Rủi ro','Nhiều việc quá hạn · Nhóm Quá hạn thu gọn được; mặc định thu gọn khi > 5 việc'],
 /* ---- Flow ---- */
 f99:['flow',99,'F2.1 b1','SCR-01 · Chạm ô tròn (hoặc vuốt phải > 40%) · Ô đầy, gạch ngang, rung nhẹ (BR-13)'],
 f100:['flow',100,'F2.1 b2','SCR-01 · (Tuỳ chọn) chạm lại trong 1 giây · Huỷ, không ghi gì'],
 f101:['flow',101,'F2.1 b3','SCR-01 · Sau 1 giây việc rời danh sách, snackbar MSG-10 · Hoàn tác'],
 f102:['flow',102,'F2.1 b4','SCR-01 · Việc cuối của Hôm nay → MSG-16 "Bạn đã xong hết việc hôm nay!"'],
 f110:['flow',110,'F2.2 b1','SCR-07 · Mở tab Đã xong · Nhóm Hôm nay / Hôm qua / {thứ, dd/mm} + số việc; "Xong lúc {giờ}", "Xong trễ"'],
 f111:['flow',111,'F2.2 b2','SCR-07 · Bỏ tích 1 việc · Việc về CHUA_XONG, toast MSG-11 "Đã chuyển về {danh sách}"'],
 f119:['flow',119,'F2.3 b1','SCR-07 · Menu ⋯ → "Xoá tất cả việc đã xong" · Popup MSG-12 ghi số việc, nút đỏ "Xoá {n} việc"'],
 f120:['flow',120,'F2.3 b2','SCR-07 · Xác nhận · Xoá, snackbar MSG-13 · Hoàn tác 5 giây'],
 f130:['flow',130,'F3.1 b1','SCR-01 · Bấm nút Lọc · Mở SCR-08'],
 f131:['flow',131,'F3.1 b2','SCR-08 · Chọn nhãn / ưu tiên · Nút "Xem {n} việc" cập nhật ngay'],
 f132:['flow',132,'F3.1 b3','SCR-08 · Bấm "Xem {n} việc" · Về SCR-01, hàng chip ghi tên giá trị, mỗi chip có ✕, cuối là "Xoá lọc"'],
 f133:['flow',133,'F3.1 b4','SCR-01 · Không việc nào khớp · MSG-19 + "Xoá lọc"'],
 f137:['flow',137,'F3.2','Tham chiếu: Superlist. Nhãn hiện "Theo hạn" / "Theo ưu tiên" / "Mới tạo trước"; chọn trong SCR-08 (BR-22, BR-23).'],
 f145:['flow',145,'F3.3 b1','SCR-01 · Bấm Tìm · Mở SCR-09, gợi ý "Gõ để tìm trong tất cả việc, kể cả việc đã xong"'],
 f146:['flow',146,'F3.3 b2','SCR-09 · Gõ từ khoá · Sau 300 ms: nhóm "Chưa xong" rồi "Đã xong", tô đậm phần khớp'],
 f147:['flow',147,'F3.3 b3','SCR-09 · (Tuỳ chọn) chip lọc kèm · Trạng thái / Nhãn / Ưu tiên'],
 f148:['flow',148,'F3.3 b4','SCR-09 · Chạm kết quả · Mở SCR-03'],
 f149:['flow',149,'F3.3 b5','SCR-09 · Không có kết quả · MSG-20 nhắc lại từ khoá'],
 f156:['flow',156,'Tự thiết kế TN02','Vuốt phải để hoàn thành · Rung nhẹ · Giữ việc 1 giây · Nhóm theo ngày hoàn thành · Mở lại từ tab Đã xong'],
 f157:['flow',157,'Tự thiết kế TN03','Nhóm Quá hạn thu gọn khi > 5 việc · Badge tab Hôm nay · Tìm không dấu · Nhớ bộ lọc khi đóng app · Màn trống (người mới, xong hết, lọc không ra)'],
 f162:['flow',162,'Cần tránh','Thao tác hàng loạt chỉ có xác nhận, không nói số lượng, không hoàn tác (Superlist).'],
 f163:['flow',163,'Cần tránh','Đang lọc mà danh sách không báo gì (Todoist, Me+).'],
 /* ---- Quyết định ---- */
 dh9:['dht',9,'Quyết định','Tích ô tròn (hoặc vuốt phải > 40%): ô đầy, gạch ngang, rung nhẹ, giữ 1 giây rồi rời danh sách (BR-12, BR-13).'],
 dh10:['dht',10,'Quyết định','Snackbar MSG-10 có Hoàn tác 5 giây. Không hộp xác nhận.'],
 dh11:['dht',11,'Quyết định','Không dồn việc xong xuống cuối danh sách (Evernote, Amie); không confetti mỗi lần tích.'],
 dd9:['ddx',9,'Quyết định','Tab "Đã xong" riêng trên tab bar, nhóm Hôm nay / Hôm qua / {thứ, dd/mm}, mỗi nhóm có số đếm (BR-16).'],
 dd10:['ddx',10,'Quyết định','Bỏ tích ngay trong tab là mở lại, kèm MSG-11 báo việc về danh sách nào.'],
 dd11:['ddx',11,'Quyết định','Dòng đã xong: gạch ngang + chữ màu phụ + "Xong lúc {giờ}"; việc trễ có nhãn "Xong trễ".'],
 dc9:['dxt',9,'Quyết định','Menu ⋯ ở SCR-07 → "Xoá tất cả việc đã xong".'],
 dc10:['dxt',10,'Quyết định','Popup MSG-12 ghi rõ số việc; nút đỏ đặt tên theo kết quả ("Xoá 12 việc").'],
 dc11:['dxt',11,'Quyết định','Xoá xong vẫn có snackbar MSG-13 với Hoàn tác 5 giây (BR-17).'],
 dl9:['dloc',9,'Quyết định','Đang lọc → hàng chip luôn hiện trên đầu danh sách, mỗi chip có ✕, cuối hàng là "Xoá lọc".'],
 dl10:['dloc',10,'Quyết định','Chip ghi tên giá trị (vd "Khách A, Khách B"), không chỉ số lượng như Jira.'],
 dl11:['dloc',11,'Quyết định','Nút Lọc mở SCR-08; chọn là danh sách cập nhật, nút "Xem {n} việc".'],
 dl12:['dloc',12,'Quyết định','Mặc định không chọn gì = không lọc (không tích sẵn hết như Todoist).'],
 ds9:['dsx',9,'Quyết định','Cách sắp xếp đang dùng hiện thành chữ: "Theo hạn" (mặc định), "Theo ưu tiên", "Mới tạo trước" (BR-22, BR-23).'],
 ds10:['dsx',10,'Quyết định','Không gom Sort + Filter vào một bảng nhiều màn con như Todoist (lọc 2 tiêu chí mất 7 bước).'],
 ds14:['dsx',14,'Hệ quả','Đổi sang Theo ưu tiên hoặc Mới tạo trước thì bỏ nhóm theo ngày, giữ nhóm Quá hạn.'],
 dk9:['dtk',9,'Quyết định','SCR-09 là màn riêng; kết quả cập nhật khi gõ (300 ms), bỏ dấu, không phân biệt hoa thường (BR-25).'],
 dk10:['dtk',10,'Quyết định','Nhóm "Chưa xong" trước, "Đã xong" sau; tô đậm phần khớp.'],
 dk11:['dtk',11,'Quyết định','Lọc kèm ngay dưới ô tìm: Trạng thái, Nhãn, Ưu tiên; không nhớ khi đóng màn (BR-26).'],
 dk12:['dtk',12,'Quyết định','Không có kết quả: nhắc lại từ khoá, chỉ 1 hướng đi (MSG-20).'],
 /* ---- Prototype tự đặt ---- */
 x_sortbtn:['proto',0,'Chưa có trong SRS','Nút ghi tên cách sắp xếp ("Theo hạn") có trong flow và quyết định, nhưng SRS SCR-01 không liệt kê. Prototype đặt nút ở đầu danh sách, chạm mở SCR-08.'],
 x_sortgroup:['proto',0,'Mơ hồ','BR-23 "bỏ nhóm theo ngày, giữ nhóm Quá hạn": chưa nói phần còn lại hiện dưới tiêu đề gì. Prototype gộp thành 1 nhóm mang tên tab.'],
 x_loaderr:['proto',0,'Chưa có MSG','Màn lỗi "Không tải được danh sách" + Thử lại (UC-08 E1) chưa có mã MSG.'],
 x_smenu:['proto',0,'Chưa mô tả','Chip lọc kèm ở SCR-09 mở ra gì chưa được mô tả. Prototype: chạm chip mở menu nhỏ chọn giá trị.'],
 x_donetime:['proto',0,'Chưa có MSG','"Đã hoàn thành lúc {giờ}" ở SCR-03 có trong UC-05 A3 và PRD nhưng không có mã MSG, không nói khi việc xong từ ngày khác thì ghi ngày không.'],
 x_detailtick:['proto',0,'Mơ hồ','Tích ở SCR-03 có giữ 1 giây như BR-13 không, và bỏ tích ở SCR-03 có báo MSG-11 không: SRS chưa nói. Prototype: đổi trạng thái ngay, không toast.'],
 x_pendingempty:['proto',0,'Mơ hồ','Trong 5 giây chờ hoàn tác việc cuối của Hôm nay, danh sách hiện gì: SRS nói màn trống hiện "sau bước 5". Prototype để trống vùng danh sách tới khi hết 5 giây.']
};

/* ============ Luồng theo flow.md ============ */
const FLOWS_BY={
 1:[
 {id:'F1.1',name:'Tạo việc · ô nhập nổi trên bàn phím',ref:'f52',steps:[
   {id:'F1.1.1',tx:'Bấm "+" → mở Thêm nhanh, bàn phím bật, chip mặc định',refs:['f52','s120','s121','s39','p119','p123'],go:'add'},
   {id:'F1.1.2',tx:'Gõ tiêu đề → nút Lưu bật khi hợp lệ',refs:['f53','s123','s33','s301'],go:'add'},
   {id:'F1.1.3',tx:'(Tuỳ chọn) Hạn / Ưu tiên / Nhãn, chọn xong quay về ô nhập',refs:['f54','s122','s133','s297','p135'],go:'due'},
   {id:'F1.1.4',tx:'Bấm Lưu hoặc Xong → việc vào danh sách, ô nhập trống để ghi tiếp',refs:['f55','s124','s125','s132','p125','p129'],go:'add-filled'},
   {id:'F1.1.5',tx:'Vuốt xuống / chạm ngoài → đóng; còn chữ → giữ bản nháp',refs:['f56','s126','s135','s38','p127'],go:'add-filled'},
   {id:'F1.1.6',tx:'Nhánh "Mở rộng" → Chi tiết, mang theo dữ liệu',refs:['f58','s136','s299','p141'],go:'expand'}]},
 {id:'F1.2',name:'Xoá việc · vuốt trái, Hoàn tác 5 giây',ref:'f66',steps:[
   {id:'F1.2.1',tx:'Vuốt trái dòng việc → lộ nút Xoá đỏ',refs:['f66','s224','s284','dx9','p163'],go:'swipe'},
   {id:'F1.2.2',tx:'Bấm Xoá → ẩn việc, snackbar MSG-08 · Hoàn tác',refs:['f67','s226','s404','s42','dx10','p167'],go:'swipe'},
   {id:'F1.2.3',tx:'Bấm Hoàn tác → việc về đúng vị trí cũ',refs:['f68','s233','p169'],go:'swipe'},
   {id:'F1.2.4',tx:'Thay thế: Chi tiết → ⋯ → Xoá',refs:['f70','s234','s314','s418'],go:'detail'}]},
 {id:'F1.3',name:'Gán nhãn · ô "Tìm hoặc tạo nhãn"',ref:'f78',steps:[
   {id:'F1.3.1',tx:'Gõ vài chữ → lọc nhãn có sẵn',refs:['f78','s330','dn9'],go:'labels'},
   {id:'F1.3.2',tx:'Không khớp → "Tạo nhãn …" → tạo, tự gán màu, chọn sẵn',refs:['f79','s134','s37','dn10','p139'],go:'labels'},
   {id:'F1.3.3',tx:'Bấm Xong → về ô nhập / Chi tiết với chip nhãn',refs:['f80','s332','s298'],go:'labels'}]},
 {id:'F1.4',name:'Sửa việc · tự lưu',ref:'f84',steps:[
   {id:'F1.4.1',tx:'Chạm việc → Chi tiết',refs:['f84','s176','s283','p149'],go:'detail'},
   {id:'F1.4.2',tx:'Sửa trường nào lưu trường đó sau 500 ms, cập nhật "Sửa lúc"',refs:['f84','s40','s179','s313','p151','p64'],go:'detail'},
   {id:'F1.4.3',tx:'Xoá trống tiêu đề rồi quay lại → giữ tên cũ, MSG-02',refs:['f84','s41','s187','s398','p153'],go:'detail'},
   {id:'F1.4.4',tx:'Đổi hạn làm việc rời danh sách → MSG-03',refs:['f84','s188','s399','p155'],go:'detail'}]},
 {id:'F1.5',name:'Quản lý nhãn · Bản nháp',ref:'f88',steps:[
   {id:'F1.5.1',tx:'Cài đặt → Nhãn: đổi tên inline, trùng → MSG-09',refs:['f88','s263','s264','s339','s274','p177','p179'],go:'labelmgr'},
   {id:'F1.5.2',tx:'Đổi màu bằng chấm màu đầu dòng',refs:['f88','s342','s37','x_palette'],go:'labelmgr'},
   {id:'F1.5.3',tx:'Xoá nhãn → MSG-06 kèm số việc',refs:['f88','s340','s402','s43','p181'],go:'labelmgr'},
   {id:'F1.5.4',tx:'Cài đặt → Bản nháp: chạm để khôi phục, trùng → MSG-21',refs:['f89','s349','s406','s287'],go:'drafts'},
   {id:'F1.5.5',tx:'Vuốt trái bản nháp để xoá, có Hoàn tác',refs:['f89','s350','x_draftdel'],go:'drafts'}]}
],
 2:[
 {id:'F2.1',name:'Hoàn thành · tích 1 lần, snackbar Hoàn tác',ref:'f99',steps:[
   {id:'F2.1.1',tx:'Chạm ô tròn (hoặc vuốt phải > 40%) → ô đầy, gạch ngang, rung nhẹ, giữ 1 giây',refs:['f99','h31','h32','h57','h206','h209','dh9','q114'],go:'dang-hoan-thanh'},
   {id:'F2.1.2',tx:'(Tuỳ chọn) chạm lại trong 1 giây → huỷ, không ghi gì',refs:['f100','h106','q116'],go:'dang-hoan-thanh'},
   {id:'F2.1.3',tx:'Sau 1 giây việc rời danh sách, snackbar MSG-10 · Hoàn tác',refs:['f101','h33','h98','h99','h253','dh10','q118'],go:'cho-hoan-tac'},
   {id:'F2.1.4',tx:'Bấm Hoàn tác trong 5 giây → việc về đúng vị trí cũ',refs:['h107','h34'],go:'cho-hoan-tac'},
   {id:'F2.1.5',tx:'Việc cuối của Hôm nay → MSG-16 "Bạn đã xong hết việc hôm nay!"',refs:['f102','h109','h100','k296','x_pendingempty'],go:'viec-cuoi'},
   {id:'F2.1.6',tx:'Thay thế: tích ở Chi tiết → ở lại, "Đã hoàn thành lúc {giờ}"',refs:['h108','h196','q124','q126','x_donetime','x_detailtick'],go:'chi-tiet-xong'}]},
 {id:'F2.2',name:'Xem lại & mở lại · tab Đã xong',ref:'f110',steps:[
   {id:'F2.2.1',tx:'Mở tab Đã xong → nhóm Hôm nay / Hôm qua / {thứ, dd/mm} + số việc; "Xong lúc", "Xong trễ"',refs:['f110','h35','h143','h218','h219','dd9','dd11','q134','q136'],go:'da-xong'},
   {id:'F2.2.2',tx:'Bỏ tích 1 việc → về CHUA_XONG, toast MSG-11 "Đã chuyển về {danh sách}"',refs:['f111','h144','h145','h254','h34','dd10','q144'],go:'da-xong'},
   {id:'F2.2.3',tx:'Mở lại việc có hạn đã qua → nhóm Quá hạn, MSG-11 nêu "Hôm nay"',refs:['h153','h34','q146'],go:'da-xong'},
   {id:'F2.2.4',tx:'Chạm việc → Chi tiết, sửa được, không đổi trạng thái',refs:['h152'],go:'da-xong'},
   {id:'F2.2.5',tx:'Vuốt trái việc đã xong → Xoá như TN01',refs:['h135','q158','s404'],go:'da-xong'},
   {id:'F2.2.6',tx:'Chưa có việc nào xong → màn trống MSG-14',refs:['h151','h220','h257','q138'],go:'da-xong-trong'}]},
 {id:'F2.3',name:'Xoá tất cả việc đã xong',ref:'f119',steps:[
   {id:'F2.3.1',tx:'Menu ⋯ → "Xoá tất cả việc đã xong" → popup MSG-12 ghi số việc',refs:['f119','h178','h179','h255','h36','dc9','dc10','q154','q156'],go:'xoa-tat-ca'},
   {id:'F2.3.2',tx:'Xác nhận → ẩn toàn bộ, snackbar MSG-13 · Hoàn tác 5 giây',refs:['f120','h181','h256','dc11','f162'],go:'xoa-tat-ca'},
   {id:'F2.3.3',tx:'Bấm Hoàn tác → hiện lại toàn bộ',refs:['h187'],go:'xoa-tat-ca'},
   {id:'F2.3.4',tx:'Không có việc nào → mục menu disabled',refs:['h188','q154'],go:'da-xong-trong'}]}
 ],
 3:[
 {id:'UC-08',name:'Xem danh sách & màn trống (SRS, flow.md chưa có bước)',ref:'k104',steps:[
   {id:'UC-08.1',tx:'Mở app → Hôm nay: nhóm Quá hạn, nhóm Hôm nay, badge',refs:['k104','k105','k31','k40','k218','r115','r117'],go:'co-du-lieu'},
   {id:'UC-08.2',tx:'Đổi tab Sắp tới (7 ngày rồi "Sau này") / Tất cả (Quá hạn · Có hạn · Không có hạn)',refs:['k107','k33','k34','r127','r129','r131'],go:'sap-toi'},
   {id:'UC-08.3',tx:'Nhóm Quá hạn > 5 việc → thu gọn; chạm tiêu đề để mở, nhớ theo tab',refs:['k32','k232','r188','f157'],go:'qua-han-thu-gon'},
   {id:'UC-08.4',tx:'Đang đọc dữ liệu → skeleton 3 dòng',refs:['k63'],go:'dang-tai'},
   {id:'UC-08.5',tx:'Người mới → MSG-15 + "Thêm việc đầu tiên"',refs:['k64','k113','k295','r119'],go:'trong-lan-dau'},
   {id:'UC-08.6',tx:'Hết việc → MSG-16 / MSG-17 / MSG-18 theo tab',refs:['k65','k114','k296','k297','k298','r119'],go:'trong-da-xong'}]},
 {id:'F3.1',name:'Lọc · hàng chip luôn hiện',ref:'f130',steps:[
   {id:'F3.1.1',tx:'Bấm nút Lọc → mở Bộ lọc & sắp xếp',refs:['f130','k152','k153','k220','dl11'],go:'loc-chua-chon'},
   {id:'F3.1.2',tx:'Chọn nhãn / ưu tiên → nút "Xem {n} việc" cập nhật ngay',refs:['f131','k154','k155','k246','k37','dl12','r139'],go:'loc-da-chon'},
   {id:'F3.1.3',tx:'Bấm "Xem {n} việc" → hàng chip ghi tên giá trị, mỗi chip có ✕, cuối là "Xoá lọc"',refs:['f132','k157','k231','k67','dl9','dl10','r141','f163'],go:'dang-loc'},
   {id:'F3.1.4',tx:'Không việc nào khớp → MSG-19 + "Xoá lọc"',refs:['f133','k165','k68','k299','r143'],go:'loc-khong-co'},
   {id:'F3.1.5',tx:'Bấm ✕ trên chip / "Xoá lọc" → bỏ giá trị, sắp xếp giữ nguyên',refs:['k163','k164'],go:'dang-loc'},
   {id:'F3.1.6',tx:'Đổi tab → bộ lọc nhớ riêng từng tab',refs:['k37','k116','r145'],go:'dang-loc'}]},
 {id:'F3.2',name:'Sắp xếp · nút ghi tên',ref:'f137',steps:[
   {id:'F3.2.1',tx:'Nút ghi tên "Theo hạn" → chọn cách sắp xếp trong Bộ lọc & sắp xếp',refs:['f137','ds9','ds10','k244','r151','x_sortbtn'],go:'sap-xep'},
   {id:'F3.2.2',tx:'Theo ưu tiên / Mới tạo trước → bỏ nhóm theo ngày, giữ nhóm Quá hạn',refs:['k36','ds14','r153','x_sortgroup'],go:'theo-uu-tien'}]},
 {id:'F3.3',name:'Tìm kiếm · màn riêng',ref:'f145',steps:[
   {id:'F3.3.1',tx:'Bấm Tìm → màn Tìm kiếm, gợi ý "Gõ để tìm trong tất cả việc, kể cả việc đã xong"',refs:['f145','k198','k199','k253','k221','dk9'],go:'chua-nhap'},
   {id:'F3.3.2',tx:'Gõ từ khoá → sau 300 ms: nhóm "Chưa xong" rồi "Đã xong", tô đậm phần khớp',refs:['f146','k38','k39','k201','k255','k256','dk10','r161','r163','r165'],go:'co-ket-qua'},
   {id:'F3.3.3',tx:'(Tuỳ chọn) chip lọc kèm Trạng thái / Nhãn / Ưu tiên',refs:['f147','k254','k39','dk11','x_smenu'],go:'loc-kem'},
   {id:'F3.3.4',tx:'Chạm kết quả → Chi tiết; quay lại giữ từ khoá',refs:['f148','k203','k212'],go:'co-ket-qua'},
   {id:'F3.3.5',tx:'Không có kết quả → MSG-20 nhắc lại từ khoá',refs:['f149','k209','k257','k300','dk12','r167'],go:'khong-co-ket-qua'}]}
 ]
};
let FLOWS=FLOWS_BY[curTN];

/* ============ Đối chiếu ============ */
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
let FINDINGS=FINDINGS_BY[curTN];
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
let MATCHED=MATCHED_BY[curTN];

/* ============ Dữ liệu mẫu ============ */
const PALETTE=['#D4E0F6','#E6DDF2','#DFE8CD','#F1EAD8','#DFEBE3','#F6DFD2','#F3D9DF','#D3EBF0','#F3EDC4','#DCD8F3','#E9E1D6','#E4E4E0'];
const TODAY='2026-11-28', NOW_MIN=10*60+30;
const START=Date.now();
let DATA=null; /* data/*.json, nạp trong boot() */
function seed(){ const c=JSON.parse(JSON.stringify(DATA)); return {tab:'today',labels:c.labels,tasks:c.tasks,everHad:true,
  pref:{today:{labels:[],prios:[],sort:'due'},upcoming:{labels:[],prios:[],sort:'due'},all:{labels:[],prios:[],sort:'due'}},
  collapse:{today:null,all:null},draft:null,archive:c.drafts,storageFull:false}; }
let S=null, seq=100;
function freshUI(){return {page:null,detailId:null,detail:null,sheet:null,menu:null,dialog:null,add:null,picker:null,pal:null,lerr:null,toast:null,snack:null,fpick:null,search:null,loading:false,loadErr:false}}
let UI=freshUI();
let trace=false, selKeys=null, selName='', panelTab='flow', logs=[], hitSteps=new Set(), nowStep=null;

/* ============ Tiện ích ngày giờ ============ */
const DOW=['Chủ nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
const DOWS=['CN','T2','T3','T4','T5','T6','T7'];
function d(s){const [y,m,dd]=s.split('-').map(Number);return new Date(y,m-1,dd)}
function iso(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}
function addDays(s,n){const x=d(s);x.setDate(x.getDate()+n);return iso(x)}
function diff(a,b){return Math.round((d(a)-d(b))/864e5)}
function clock(){const m=NOW_MIN+Math.floor((Date.now()-START)/60000);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
function stamp(){return clock()+' · 28/11'}
function dueLabel(due,time){
  if(!due) return '';
  const n=diff(due,TODAY); let s;
  if(n===0) s='Hôm nay'; else if(n===1) s='Ngày mai'; else if(n===-1) s='Hôm qua';
  else {const x=d(due); s=DOWS[x.getDay()]+', '+String(x.getDate()).padStart(2,'0')+'/'+String(x.getMonth()+1).padStart(2,'0')}
  return time? s+' '+time : s;
}
function tmin(t){if(!t) return 24*60-1;const [h,m]=t.split(':').map(Number);return h*60+m}
function overdue(t){ if(!t.due) return false; const n=diff(t.due,TODAY); return n<0 || (n===0 && t.time && tmin(t.time)<NOW_MIN+Math.floor((Date.now()-START)/60000)); }
function weekendDate(){const x=d(TODAY);const g=x.getDay();if(g===6) return TODAY; if(g===0) return addDays(TODAY,6); return addDays(TODAY,6-g)}
function nextMonday(){const x=d(TODAY);const g=x.getDay();return addDays(TODAY,((8-g)%7)||7)}

/* ============ Danh sách ============ */
const TABNAME={today:'Hôm nay',upcoming:'Sắp tới',all:'Tất cả',done:'Đã xong'};
const SORTNAME={due:'Theo hạn',prio:'Theo ưu tiên',new:'Mới tạo trước'};
function openTasks(){return S.tasks.filter(t=>t.status==='OPEN')}
function doneTasks(){return S.tasks.filter(t=>t.status==='DONE')}
function sortT(a,b){
  if(a.due!==b.due){ if(!a.due) return 1; if(!b.due) return -1; return a.due<b.due?-1:1 }
  if(!!a.time!==!!b.time) return a.time?-1:1;
  if(a.time&&b.time&&a.time!==b.time) return a.time<b.time?-1:1;
  if(a.prio!==b.prio) return b.prio-a.prio;
  return a.ord-b.ord;
}
function sorter(k){ if(k==='prio') return (a,b)=>(b.prio-a.prio)||sortT(a,b); if(k==='new') return (a,b)=>b.ord-a.ord; return sortT; }
function inTab(t,tab){
  if(tab==='done') return t.status==='DONE';
  if(t.status!=='OPEN') return false;
  if(tab==='today') return !!t.due && diff(t.due,TODAY)<=0;
  if(tab==='upcoming') return !!t.due && diff(t.due,TODAY)>=1;
  return true; }
function homeTab(t){ if(t.due && diff(t.due,TODAY)<=0) return 'today'; if(t.due) return 'upcoming'; return 'all'; }
function pref(tab){ return S.pref[tab]||{labels:[],prios:[],sort:'due'} }
function hasFilter(f){ return f.labels.length>0 || f.prios.length>0 }
function matchF(t,f){ return (!f.labels.length || t.labels.some(x=>f.labels.includes(x))) && (!f.prios.length || f.prios.includes(t.prio)) }
function tabTasks(tab){ return openTasks().filter(t=>inTab(t,tab)) }
function countFor(tab,f){ return tabTasks(tab).filter(t=>matchF(t,f)).length }
function todayCount(){ return tabTasks('today').length }
function overOpen(tab,n){ const c=S.collapse[tab]; return c===null||c===undefined ? n<=5 : !c }
function groups(tab){
  const f=pref(tab), L=tabTasks(tab).filter(t=>matchF(t,f)).sort(sorter(f.sort)), G=[];
  const push=(k,name,items,over)=>{ if(items.length) G.push({k,name,items,over}) };
  const hasOver=tab==='today'||tab==='all';
  if(f.sort!=='due'){ if(hasOver) push('o','Quá hạn',L.filter(overdue),true); push('r',TABNAME[tab],hasOver?L.filter(t=>!overdue(t)):L); return G; }
  if(tab==='today'){ push('o','Quá hạn',L.filter(overdue),true); push('t','Hôm nay',L.filter(t=>!overdue(t))); }
  else if(tab==='upcoming'){
    const by={}; L.forEach(t=>{const n=diff(t.due,TODAY); const k=n<=7?t.due:'later'; (by[k]=by[k]||[]).push(t)});
    Object.keys(by).filter(k=>k!=='later').sort().forEach(k=>push(k,dueLabel(k).replace(/^(T\d|CN), /,m=>DOW[d(k).getDay()]+', '),by[k]));
    if(by.later) push('later','Sau này',by.later);
  } else { push('o','Quá hạn',L.filter(overdue),true); push('h','Có hạn',L.filter(t=>t.due&&!overdue(t))); push('n','Không có hạn',L.filter(t=>!t.due)); }
  return G;
}
function doneGroups(){
  const L=doneTasks().sort((a,b)=>(b.doneDay+b.doneTime).localeCompare(a.doneDay+a.doneTime)), by={}, G=[];
  L.forEach(t=>{(by[t.doneDay]=by[t.doneDay]||[]).push(t)});
  Object.keys(by).sort().reverse().forEach(k=>{const n=diff(k,TODAY); const x=d(k);
    G.push({k,name:n===0?'Hôm nay':n===-1?'Hôm qua':`${DOW[x.getDay()]}, ${String(x.getDate()).padStart(2,'0')}/${String(x.getMonth()+1).padStart(2,'0')}`,items:by[k]})});
  return G;
}
/* Tìm kiếm không dấu (BR-25): chuẩn hoá từng ký tự để giữ vị trí khớp trên chuỗi gốc */
function nchar(c){ return c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'d').toLowerCase().charAt(0)||c }
function norm(s){ return [...String(s||'')].map(nchar).join('') }
function hl(text,q){
  const src=[...String(text||'')]; if(!q) return esc(text);
  const n=src.map(nchar).join(''), qq=norm(q); if(!qq) return esc(text);
  let out='', i=0, j;
  while((j=n.indexOf(qq,i))>=0){ out+=esc(src.slice(i,j).join(''))+`<b class="hit">${esc(src.slice(j,j+qq.length).join(''))}</b>`; i=j+qq.length; }
  return out+esc(src.slice(i).join(''));
}
function searchHits(){
  const s=UI.search; const q=norm(s.applied.trim()); if(!q) return null;
  const ok=t=>{
    if(t.status!=='OPEN'&&t.status!=='DONE') return false;
    if(s.status==='open'&&t.status!=='OPEN') return false; if(s.status==='done'&&t.status!=='DONE') return false;
    if(!matchF(t,{labels:s.labels,prios:s.prios})) return false;
    return norm(t.title).includes(q)||norm(t.note).includes(q)||t.labels.some(id=>{const l=lab(id);return l&&norm(l.name).includes(q)}) };
  const L=S.tasks.filter(ok).sort(sortT);
  return {open:L.filter(t=>t.status==='OPEN'),done:L.filter(t=>t.status==='DONE')};
}
function lab(id){return S.labels.find(l=>l.id===id)}

/* ============ Icons ============ */
const P={
 plus:'<path d="M12 5v14M5 12h14"/>',cal:'<rect x="3.5" y="5" width="17" height="16" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
 flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',tag:'<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8.5 8.5-9 9z"/><circle cx="8" cy="8" r="1.4"/>',
 expand:'<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',back:'<path d="M15 5l-7 7 7 7"/>',
 dots:'<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>',
 filter:'<path d="M4 5h16l-6 8v6l-4-2v-4z"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
 done:'<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8L16.2 9.6"/>',note:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
 warn:'<path d="M12 9.5v4M12 17h.01"/><path d="M10.3 4 2.3 18a2 2 0 0 0 1.7 3h16a2 2 0 0 0 1.7-3l-8-14a2 2 0 0 0-3.4 0z"/>',
 draft:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',chev:'<path d="M9 5l7 7-7 7"/>',clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 cloud:'<path d="M7 18h10a4 4 0 0 0 .5-8A6 6 0 0 0 6 11a3.5 3.5 0 0 0 1 7z"/><path d="M9.5 13.5l2 2 3.5-3.5"/>',
 sort:'<path d="M7 4v16M4 7l3-3 3 3M17 20V4M14 17l3 3 3-3"/>',
 help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 0 1 4.4 1c0 1.5-2.2 1.9-2.2 3.2M12 17h.01"/>',
 rerun:'<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>'
};
function ic(n,cls){return `<svg class="${cls||'ico'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`}
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PR=['Không','Thấp','Trung bình','Cao'];

/* ============ Render máy ============ */
const phone=document.getElementById('phone');
function lchip(id,x){const l=lab(id); if(!l) return ''; return `<span class="lchip" style="background:${PALETTE[l.color]}"><span class="dot"></span>${esc(l.name)}${x||''}</span>`}
function shortTitle(t){return t.length>30?t.slice(0,30)+'…':t}
function rowHTML(t,o){
  o=o||{}; const isDone=t.status==='DONE', ing=!!CT[t.id], q=o.q||'';
  const o2=!isDone&&overdue(t);
  const due=!isDone&&t.due?`<span class="due ${o2?'over':''}" ${o2?'data-t="s69 h208" data-tn="Hạn quá hạn"':''}>${ic(o2?'warn':'cal')}${o2?'Quá hạn · ':''}${dueLabel(t.due,t.time)}</span>`:'';
  const doneAt=isDone?`<span data-t="h219 dd11 q136" data-tn='"Xong lúc {giờ}"'>Xong lúc ${t.doneTime}${o.showDay&&t.doneDay!==TODAY?' · '+dueLabel(t.doneDay):''}</span>`:'';
  const late=isDone&&t.late?`<span class="lpill" data-t="h219 h33 dd11" data-tn='Nhãn "Xong trễ"'>${ic('clock')}Xong trễ</span>`:'';
  const pf=!isDone&&t.prio?`<span class="pflag p${t.prio}">${ic('flag')}${PR[t.prio]}</span>`:'';
  const ls=t.labels.slice(0,3).map(id=>{const l=lab(id); return l?`<span class="lchip" style="background:${PALETTE[l.color]}"><span class="dot"></span>${hl(l.name,q)}</span>`:''}).join('');
  const nt=t.note?`<span title="Có ghi chú" aria-label="Có ghi chú">${ic('note')}</span>`:'';
  const titleHit=q&&norm(t.title).includes(norm(q));
  const snip=q&&!titleHit&&norm(t.note).includes(norm(q))?`<span class="snip" data-t="k210" data-tn="Đoạn ghi chú có phần khớp">${hl(t.note,q)}</span>`:'';
  const right=!isDone&&!o.noRight;
  const cAct=isDone?'reopen':'complete';
  const cLbl=isDone?`Bỏ đánh dấu hoàn thành ${esc(t.title)}`:`Đánh dấu hoàn thành ${esc(t.title)}`;
  return `<div class="row-wrap" data-rid="${t.id}">
    ${right?`<button class="row-done" data-act="complete" data-id="${t.id}" tabindex="-1" data-t="h209 h31 f156" data-tn='Vuốt phải: nền xanh, chữ "Xong"'>${ic('check')}Xong</button>`:''}
    <button class="row-del" data-act="del" data-id="${t.id}" data-t="s224 h210 f66 dx9 s42${isDone?' h135 q158':''}" data-tn="Nút Xoá lộ ra khi vuốt trái">${ic('trash')}Xoá</button>
    <div class="row ${UI.flash===t.id?'newrow':''} ${ing?'completing':''} ${isDone?'isdone':''}" data-swipe="${t.id}" ${right?'data-right="1"':''} data-t="u69 h207 h211 s283" data-tn="Dòng việc">
      <button class="circle p${t.prio} ${ing||isDone?'on':''}" data-act="${cAct}" data-id="${t.id}" aria-pressed="${ing||isDone}" aria-label="${cLbl}" data-t="${isDone?'h219 h144 dd10 u61':'h206 h31 h32 h57 q112 u61 h271'}" data-tn="${isDone?'Ô tròn đầy: bỏ tích để mở lại':'Ô tròn hoàn thành'}"><i>${ing||isDone?ic('check'):''}</i></button>
      <button class="row-main" data-act="open" data-id="${t.id}" data-t="s176 s283 h211 ${isDone?'h152':''}" data-tn="Chạm để mở Chi tiết">
        <div class="row-title">${hl(t.title,q)}</div>
        ${(due||pf||ls||nt||doneAt||late||snip)?`<div class="meta">${doneAt}${late}${due}${pf}${ls}${nt}${snip}</div>`:''}
      </button>
    </div></div>`;
}
const EMPTY={
  TRONG_LAN_DAU:{h:'Bắt đầu bằng một việc nhỏ.',p:'Ghi lại việc bạn cần làm hôm nay.',b:'Thêm việc đầu tiên',act:'empty-add',t:'k64 k113 k295 r119',tn:'MSG-15 · TRONG_LAN_DAU',i:'plus'},
  today:{h:'Bạn đã xong hết việc hôm nay!',p:'',b:'Thêm việc',act:'empty-add',t:'k65 k296 h109 f102 r119',tn:'MSG-16 · TRONG_DA_XONG',i:'check'},
  upcoming:{h:'Chưa có việc nào sắp tới.',p:'',b:'Thêm việc',act:'empty-add',t:'k65 k297',tn:'MSG-17 · TRONG_DA_XONG',i:'cal'},
  all:{h:'Không còn việc nào đang chờ.',p:'',b:'Thêm việc',act:'empty-add',t:'k65 k298',tn:'MSG-18 · TRONG_DA_XONG',i:'list'},
  LOC_KHONG_CO:{h:'Không có việc nào khớp bộ lọc.',p:'',b:'Xoá lọc',act:'clear-filter',t:'k68 k165 k299 f133 r143',tn:'MSG-19 · LOC_KHONG_CO',i:'filter'},
  done:{h:'Chưa có việc nào hoàn thành.',p:'Việc bạn làm xong sẽ hiện ở đây',b:'',t:'h151 h220 h257 q138',tn:'MSG-14 · Màn trống Đã xong',i:'done'}
};
function emptyHTML(e){ return `<div class="empty" data-t="${e.t}" data-tn="${e.tn}"><div class="eic">${ic(e.i)}</div><h3>${e.h}</h3>${e.p?`<div>${e.p}</div>`:''}${e.b?`<button class="cta" data-act="${e.act}">${e.b}</button>`:''}</div>` }
function pendingIn(tab){ const s=UI.snack; return !!(s&&s.kind==='complete'&&s.home===tab) }
function listState(tab){
  if(UI.loadErr) return 'LOI';
  if(UI.loading) return 'DANG_TAI';
  if(!S.everHad) return 'TRONG_LAN_DAU';
  const all=tabTasks(tab); if(!all.length) return pendingIn(tab)?'CHO':'TRONG_DA_XONG';
  const f=pref(tab); if(hasFilter(f)) return countFor(tab,f)?'DANG_LOC':'LOC_KHONG_CO';
  return 'CO_DU_LIEU';
}
function groupHead(g,tab){
  if(!g.over) return `<div class="group-h" role="heading" aria-level="3" data-t="k232 k312 r131" data-tn="Tiêu đề nhóm">${esc(g.name)} <span class="n">${g.items.length}</span></div>`;
  const open=overOpen(tab,g.items.length);
  return `<button class="group-h over tg" data-act="collapse" aria-expanded="${open}" role="heading" aria-level="3" aria-label="Quá hạn, ${g.items.length} việc, ${open?'đang mở, chạm để thu gọn':'đang thu gọn, chạm để mở'}" data-t="k32 k232 s69 k312 r188" data-tn="Nhóm Quá hạn (thu gọn / mở rộng)">${ic('warn')}Quá hạn <span class="n">${g.items.length}</span>${ic('chev','chev')}</button>`;
}
function chipBar(tab){
  const f=pref(tab), st=listState(tab), show=st==='DANG_LOC'||st==='LOC_KHONG_CO';
  const sortB=`<button class="sortbtn" data-act="open-sort" aria-label="Sắp xếp: ${SORTNAME[f.sort]}" data-t="f137 ds9 k244 x_sortbtn" data-tn="Nút sắp xếp ghi tên">${ic('sort')}${SORTNAME[f.sort]}</button>`;
  const chips=show?f.labels.map(id=>{const l=lab(id); return l?`<span class="fchip" style="background:${PALETTE[l.color]}" data-t="k231 dl10 k163 s37" data-tn="Chip bộ lọc (tên giá trị)"><span class="dot" style="background:rgba(28,30,27,.45)"></span>${esc(l.name)}<button class="x" data-act="chip-rm" data-k="l" data-v="${id}" aria-label="Bỏ lọc nhãn ${esc(l.name)}">${ic('x')}</button></span>`:''}).join('')+
    f.prios.map(p=>`<span class="fchip" data-t="k231 dl10 k163" data-tn="Chip bộ lọc (tên giá trị)"><span class="pflag p${p}" style="${p?'':'color:var(--pr-0)'}">${ic('flag')}</span>Ưu tiên ${PR[p].toLowerCase()}<button class="x" data-act="chip-rm" data-k="p" data-v="${p}" aria-label="Bỏ lọc ưu tiên ${PR[p]}">${ic('x')}</button></span>`).join('')+
    `<button class="fclear" data-act="clear-filter" data-t="k231 k164 dl9 r141" data-tn='"Xoá lọc" cuối thanh chip'>Xoá lọc</button>`:'';
  return `<div class="listbar" ${show?'data-t="k231 k67 dl9 f132 r141 f163" data-tn="Thanh chip bộ lọc"':''}>${sortB}${chips}</div>`;
}
function listHTML(){
  if(S.tab==='done') return doneHTML();
  const tab=S.tab, st=listState(tab), badge=todayCount(), f=pref(tab), x=d(TODAY);
  let body='';
  if(st==='LOI') body=`<div class="empty err" data-t="k122 x_loaderr" data-tn="Màn lỗi tải danh sách"><div class="eic">${ic('warn')}</div><h3>Không tải được danh sách</h3><button class="cta" data-act="retry">Thử lại</button></div>`;
  else if(st==='DANG_TAI') body=`<div class="rows" data-t="k63" data-tn="DANG_TAI · Skeleton 3 dòng" aria-busy="true" aria-label="Đang tải">${'<div class="skel"></div>'.repeat(3)}</div>`;
  else if(st==='TRONG_LAN_DAU') body=emptyHTML(EMPTY.TRONG_LAN_DAU);
  else if(st==='TRONG_DA_XONG') body=emptyHTML(EMPTY[tab]);
  else if(st==='CHO') body='';
  else if(st==='LOC_KHONG_CO') body=emptyHTML(EMPTY.LOC_KHONG_CO);
  else body=groups(tab).map(g=>{ const open=!g.over||overOpen(tab,g.items.length); return groupHead(g,tab)+(open?`<div class="rows">${g.items.map(t=>rowHTML(t)).join('')}</div>`:''); }).join('');
  const bar=(st==='CO_DU_LIEU'||st==='DANG_LOC'||st==='LOC_KHONG_CO')?chipBar(tab):'';
  return `<div class="screen" data-t="k226 k66" data-tn="SCR-01 Danh sách việc">
    <div class="hdr" data-t="k230" data-tn="Header SCR-01"><div>${tab==='today'?`<div class="date">${DOW[x.getDay()]}, ${x.getDate()} tháng ${x.getMonth()+1}</div>`:''}<h2>${TABNAME[tab]}</h2></div>
      <div class="hdr-actions">
        <button class="cbtn" data-act="search" aria-label="Tìm kiếm" data-t="k221 k198 f145" data-tn="Nút Tìm kiếm">${ic('search')}</button>
        <button class="cbtn" data-act="open-filter" aria-label="Lọc${hasFilter(f)?', đang lọc':''}" data-t="k220 k152 f130" data-tn="Nút Lọc (chấm báo khi đang lọc)">${ic('filter')}${hasFilter(f)?'<span class="fdot"></span>':''}</button>
        <button class="cbtn trail" data-act="settings" aria-label="Cài đặt" data-t="s286 s287 x_settings" data-tn="Nút Cài đặt">${ic('gear')}</button>
      </div></div>
    ${bar}
    <div class="scroll" id="listScroll">${body}</div>
    <button class="fab" data-act="add" aria-label="Thêm việc" data-t="k234 s120 s281 p119 u54" data-tn='Nút "+"'>${ic('plus')}</button>
    ${tabbarHTML(badge)}</div>`;
}
function tabbarHTML(badge){
  return `<nav class="tabbar" data-t="k236 k219 u77" data-tn="Tab bar">
      ${[['today','Hôm nay','sun'],['upcoming','Sắp tới','cal'],['all','Tất cả','list'],['done','Đã xong','done']].map(([k,n,i])=>`<button class="tab ${S.tab===k?'on':''}" data-act="tab" data-tab="${k}" aria-current="${S.tab===k}" ${k==='done'?'data-t="h197 dd9" data-tn="Tab Đã xong"':''} ${k==='today'?`aria-label="Hôm nay, ${badge} việc hôm nay" data-t="k40 r117" data-tn="Tab Hôm nay có badge"`:''}><span class="tic">${ic(i)}</span>${n}${k==='today'&&badge?`<span class="badge">${badge>99?'99+':badge}</span>`:''}</button>`).join('')}
    </nav>`;
}
function doneHTML(){
  const G=doneGroups(), n=doneTasks().length;
  const body=G.length?G.map(g=>`<div class="group-h" role="heading" aria-level="3" data-t="h218 h35 dd9 q134" data-tn="Tiêu đề nhóm theo ngày + số việc">${esc(g.name)} <span class="n">${g.items.length}</span></div><div class="rows">${g.items.map(t=>rowHTML(t,{noRight:true})).join('')}</div>`).join('')
    :emptyHTML(EMPTY.done);
  return `<div class="screen" data-t="h213 h143" data-tn="SCR-07 Đã xong">
    <div class="hdr" data-t="h217" data-tn="Header Đã xong"><div><h2>Đã xong</h2></div>
      <div class="hdr-actions"><button class="cbtn trail" data-act="done-menu" aria-label="Thêm thao tác" aria-haspopup="menu" data-t="h217 h178 dc9" data-tn="Menu ⋯ Đã xong">${ic('dots')}</button></div></div>
    <div class="scroll" id="listScroll">${body}</div>
    ${tabbarHTML(todayCount())}
    ${UI.menu&&UI.menu.kind==='done'?`<div class="scrim" style="background:transparent" data-act="close-menu"></div><div class="menu" style="right:16px;top:100px" role="menu"><button class="danger" role="menuitem" data-act="clear-done" ${n?'':'disabled'} data-t="h178 h188 dc9 q154" data-tn='"Xoá tất cả việc đã xong"' ${n?'':'style="color:var(--p-muted)"'}>${ic('trash')}Xoá tất cả việc đã xong</button></div>`:''}
  </div>`;
}
function addSheetHTML(){
  const a=UI.add, v=a.title.trim().length>0, len=a.title.length;
  const dueChip=a.due?`<span class="chip" data-t="s296 p123" data-tn="Chip Hạn">${ic('cal')}${dueLabel(a.due,a.time)}<button class="x" data-act="add-clear-due" aria-label="Bỏ hạn">${ic('x')}</button></span>`:'';
  const prChip=a.prio?`<span class="chip solo" data-t="s297" data-tn="Mức ưu tiên đã chọn"><span class="pflag p${a.prio}">${ic('flag')}${PR[a.prio]}</span></span>`:'';
  const lc=a.labels.map(id=>{const l=lab(id);return l?`<span class="chip" style="background:${PALETTE[l.color]}" data-t="s298 s37" data-tn="Chip nhãn">${esc(l.name)}<button class="x" data-act="add-rm-label" data-id="${id}" aria-label="Bỏ nhãn ${esc(l.name)}">${ic('x')}</button></span>`:''}).join('');
  return `<div class="scrim" data-act="add-close" data-t="s126 s82 f56" data-tn="Chạm ra ngoài để đóng"></div>
  <div class="sheet" role="dialog" aria-label="Thêm nhanh" data-t="s291 dt9" data-tn="SCR-02 Thêm nhanh">
    <button class="grab" data-act="add-close" aria-label="Đóng Thêm nhanh" data-t="s126 f56" data-tn="Thanh kéo xuống để đóng"><i></i></button>
    <div class="sheet-body">
      ${a.isDraft?`<div class="draft-tag" data-t="s300 s84 p200" data-tn='Nhãn "Bản nháp"'>${ic('draft','ico')}Bản nháp</div>`:''}
      <textarea id="addTitle" class="add-title" rows="1" maxlength="200" placeholder="Bạn cần làm gì?" aria-label="Tiêu đề việc" data-t="s295 s33 s143 f53" data-tn="Ô tiêu đề">${esc(a.title)}</textarea>
      <div id="addMsg">${a.err&&!v?`<div class="msg-inline" data-t="s397 s142" data-tn="MSG-01">${ic('warn')}Vui lòng nhập tên công việc</div>`:''}</div>
      <div class="counter ${len>=200?'max':''}" id="addCount" ${len>=180?'':'hidden'} data-t="s295 s143" data-tn="Bộ đếm ký tự">${len}/200</div>
      ${(dueChip||prChip||lc)?`<div class="chips">${dueChip}${prChip}${lc}</div>`:''}
      <div class="tools">
        <button class="cbtn ${a.due?'set':''}" data-act="open-due" data-ctx="add" aria-label="Chọn hạn" data-t="s296 s133 f54 p135" data-tn="Icon Hạn">${ic('cal')}</button>
        <button class="cbtn ${a.prio?'set':''}" data-act="open-prio" data-ctx="add" aria-label="Chọn ưu tiên" data-t="s297 s36 f54" data-tn="Icon Ưu tiên">${ic('flag')}</button>
        <button class="cbtn ${a.labels.length?'set':''}" data-act="open-labels" data-ctx="add" aria-label="Chọn nhãn" data-t="s298 s134 f54" data-tn="Icon Nhãn">${ic('tag')}</button>
        <button class="cbtn" data-act="expand" aria-label="Mở rộng" data-t="s299 s136 f58 p141" data-tn="Icon Mở rộng">${ic('expand')}</button>
        <button class="save" id="addSave" data-act="add-save" ${v?'':'disabled'} data-t="s301 s123 s124 s125 p121" data-tn="Nút Lưu">Lưu</button>
      </div>
    </div>
    <div class="kbd" aria-hidden="false" data-t="s121 p119" data-tn="Bàn phím bật sẵn">
      <div class="kr" aria-hidden="true">${'qwertyuiop'.split('').map(c=>`<span class="k">${c}</span>`).join('')}</div>
      <div class="kr" aria-hidden="true">${'asdfghjkl'.split('').map(c=>`<span class="k">${c}</span>`).join('')}</div>
      <div class="kr" aria-hidden="true"><span class="k fn">⇧</span>${'zxcvbnm'.split('').map(c=>`<span class="k">${c}</span>`).join('')}<span class="k fn">⌫</span></div>
      <div class="kr"><span class="k fn" aria-hidden="true">123</span><span class="k w" aria-hidden="true">dấu cách</span><button class="k done" data-act="add-done" data-t="s124 s142 p121" data-tn="Phím Xong trên bàn phím">Xong</button></div>
    </div></div>`;
}
function dueSheetHTML(){
  const p=UI.picker, sel=p.due, m=p.month;
  const first=new Date(m.y,m.m,1), start=(first.getDay()+6)%7, days=new Date(m.y,m.m+1,0).getDate();
  let cells=['T2','T3','T4','T5','T6','T7','CN'].map(x=>`<div class="dow">${x}</div>`).join('');
  for(let i=0;i<start;i++) cells+='<div></div>';
  for(let i=1;i<=days;i++){const s=iso(new Date(m.y,m.m,i)), n=diff(s,TODAY);
    cells+=`<button class="${n<0?'past':''} ${n===0?'today':''} ${s===sel?'sel':''}" data-act="due-pick" data-d="${s}" aria-label="${dueLabel(s)}" aria-pressed="${s===sel}">${i}</button>`}
  const q=[['Hôm nay',TODAY],['Ngày mai',addDays(TODAY,1)],['Cuối tuần',weekendDate()],['Tuần sau',nextMonday()]];
  const past=sel&&diff(sel,TODAY)<0;
  return `<div class="scrim" data-act="close-sheet"></div>
  <div class="sheet" role="dialog" aria-label="Chọn hạn" data-t="s316 s133" data-tn="SCR-04 Chọn hạn">
    <button class="grab" data-act="close-sheet" aria-label="Đóng"><i></i></button>
    <div class="sheet-body"><h3>Chọn hạn</h3>
      <div class="quick" data-t="s320 p137 ${'x_weekend'}" data-tn="Lối tắt">${q.map(([n,s])=>`<button class="${s===sel?'on':''}" data-act="due-pick" data-d="${s}">${n}<small>${DOW[d(s).getDay()]}, ${d(s).getDate()}/${d(s).getMonth()+1}</small></button>`).join('')}</div>
      <div data-t="s321 s35" data-tn="Lịch tháng">
        <div class="cal-h"><button class="cbtn trail" data-act="due-month" data-dir="-1" aria-label="Tháng trước">${ic('back')}</button><b>Tháng ${m.m+1}, ${m.y}</b><button class="cbtn trail" data-act="due-month" data-dir="1" aria-label="Tháng sau" style="transform:scaleX(-1)">${ic('back')}</button></div>
        <div class="cal">${cells}</div></div>
      ${past?`<div class="note" data-t="s321 p202 s35" data-tn="Ghi chú ngày đã qua">${ic('warn')}Việc sẽ hiện là quá hạn</div>`:''}
      <div class="line-row" data-t="s322" data-tn="Thêm giờ"><span>Thêm giờ</span><span style="display:flex;gap:8px;align-items:center">${p.time!==null?`<input class="time" type="time" id="dueTime" value="${p.time}" aria-label="Giờ">`:''}<button class="tgl" role="switch" aria-checked="${p.time!==null}" aria-label="Thêm giờ" data-act="due-time"></button></span></div>
    </div>
    <div class="sheet-foot">${p.had?`<button class="textbtn" data-act="due-clear" data-t="s323" data-tn="Bỏ hạn">Bỏ hạn</button>`:''}<button class="primary" data-act="due-ok" ${sel?'':'disabled'} data-t="s324" data-tn="Nút Xong">Xong</button></div></div>`;
}
function labelSheetHTML(){
  const p=UI.picker, q=p.q.trim(), ql=q.toLowerCase();
  const list=S.labels.filter(l=>!ql||l.name.toLowerCase().includes(ql)).sort((a,b)=>a.name.localeCompare(b.name,'vi'));
  const exact=S.labels.some(l=>l.name.toLowerCase()===ql), full=p.sel.length>=3, cap=S.labels.length>=20;
  const create=q&&!exact&&!cap?`<button class="opt create" data-act="lab-create" ${full?'disabled':''} data-t="s330 s134 f79 dn9 dn10 p139" data-tn='Dòng "Tạo nhãn …"'><span class="plus">${ic('plus')}</span>Tạo nhãn "${esc(q)}"</button>`:'';
  return `<div class="scrim" data-act="close-sheet"></div>
  <div class="sheet" role="dialog" aria-label="Chọn nhãn" data-t="s326" data-tn="SCR-05 Chọn nhãn">
    <button class="grab" data-act="close-sheet" aria-label="Đóng"><i></i></button>
    <div class="sheet-body"><h3>Nhãn</h3>
      <label class="field" data-t="s330 f78 dn9" data-tn="Ô tìm hoặc tạo nhãn">${ic('search')}<input id="labQ" maxlength="20" placeholder="Tìm hoặc tạo nhãn" value="${esc(p.q)}" aria-label="Tìm hoặc tạo nhãn"></label>
      <div id="labList">
      ${full?`<div class="msg-inline" data-t="s400 s144" data-tn="MSG-04">${ic('warn')}Mỗi việc có tối đa 3 nhãn</div>`:''}
      ${cap&&q&&!exact?`<div class="msg-inline" data-t="s401 s145" data-tn="MSG-05">${ic('warn')}Bạn đã có 20 nhãn. Xoá bớt nhãn để tạo nhãn mới</div>`:''}
      ${create}
      <div data-t="s331 s37" data-tn="Danh sách nhãn">${list.map(l=>{const on=p.sel.includes(l.id);return `<button class="opt" data-act="lab-toggle" data-id="${l.id}" ${!on&&full?'disabled':''} role="checkbox" aria-checked="${on}"><span class="box ${on?'on':''}">${on?ic('check'):''}</span><span class="sw" style="background:${PALETTE[l.color]}"></span>${esc(l.name)}</button>`}).join('')}</div>
      ${!list.length&&!q?`<p style="color:var(--p-text2)">Chưa có nhãn. Gõ tên để tạo nhãn đầu tiên.</p>`:''}
      </div></div>
    <div class="sheet-foot"><span style="color:var(--p-text2);font-size:13px">${p.sel.length}/3 nhãn</span><button class="primary" data-act="lab-ok" data-t="s332 f80" data-tn="Nút Xong">Xong</button></div></div>`;
}
function prioMenuHTML(){
  const cur=UI.menu.cur, bottom=UI.menu.ctx==='add'?260:120;
  return `<div class="scrim" style="background:transparent" data-act="close-menu"></div>
  <div class="menu" style="left:20px;bottom:${bottom}px" role="menu" aria-label="Ưu tiên" data-t="s297 s36 s311" data-tn="Menu Ưu tiên 4 mức">
    ${[3,2,1,0].map(p=>`<button role="menuitemradio" aria-checked="${cur===p}" data-act="prio-pick" data-p="${p}"><span class="pflag p${p}" style="${p?'':'color:var(--pr-0)'}">${ic('flag')}</span>${PR[p]}${cur===p?`<span class="ck">${ic('check')}</span>`:''}</button>`).join('')}</div>`;
}
function detailHTML(){
  const D=UI.detail, created=!!D.id, t=created?S.tasks.find(x=>x.id===D.id):null, isDone=!!(t&&t.status==='DONE');
  const val=(lbl,html,ph,act,tk,tn,icn)=>`<button class="drow" data-act="${act}" data-ctx="detail" data-t="${tk}" data-tn="${tn}"><span class="k">${ic(icn)}</span><span class="lab">${lbl}</span><span class="val ${html?'':'ph'}">${html||ph}</span>${ic('chev','ico')}</button>`;
  return `<div class="page" role="region" aria-label="Chi tiết việc" data-t="s303 f84" data-tn="SCR-03 Chi tiết việc">
    <div class="bar"><button class="cbtn trail" data-act="detail-back" aria-label="Quay lại" data-t="s181 s41 s187 s188" data-tn="Nút Quay lại">${ic('back')}</button>
      <span class="grow"></span>
      <span class="saved" id="savedState" data-t="s40 p64" data-tn="Trạng thái tự lưu">${D.saving?'Đang lưu…':(created?ic('cloud')+'Đã lưu':'Chưa tạo')}</span>
      <button class="cbtn trail" data-act="detail-menu" aria-label="Thêm thao tác" data-t="s314 f70" data-tn="Menu ⋯">${ic('dots')}</button></div>
    <div class="dscroll">
      <div class="dtitle-row">
        <button class="circle p${D.prio} ${isDone?'on':''}" ${created?'':'disabled'} data-act="detail-complete" aria-pressed="${isDone}" aria-label="${isDone?'Bỏ đánh dấu hoàn thành':'Đánh dấu hoàn thành'} ${esc(D.title)}" data-t="s307 h31 h108 h196 q124" data-tn="Ô tròn hoàn thành ở Chi tiết"><i>${isDone?ic('check'):''}</i></button>
        <textarea id="dTitle" class="dtitle" rows="2" maxlength="200" placeholder="Tên công việc" aria-label="Tiêu đề" data-t="s308 s33 s40 s41" data-tn="Tiêu đề">${esc(D.title)}</textarea></div>
      ${isDone?`<span class="done-at" data-t="h108 q126 x_donetime" data-tn='"Đã hoàn thành lúc {giờ}"'>Đã hoàn thành lúc ${t.doneTime}</span>`:''}
      <textarea id="dNote" class="dnote" rows="4" maxlength="2000" placeholder="Thêm ghi chú" aria-label="Ghi chú" data-t="s309 s34" data-tn="Ghi chú">${esc(D.note)}</textarea>
      <div class="counter ${D.note.length>=2000?'max':''}" id="noteCount" data-t="s34" data-tn="Bộ đếm ghi chú">${D.note.length}/2.000</div>
      <div class="drows">
        ${val('Hạn',D.due?`<span class="${D.due&&diff(D.due,TODAY)<0?'':''}">${dueLabel(D.due,D.time)}</span>`:'','Thêm hạn','open-due','s310 s35','Dòng Hạn','cal')}
        ${val('Ưu tiên',D.prio?`<span class="pflag p${D.prio}">${ic('flag')}${PR[D.prio]}</span>`:'','Không','open-prio','s311 s36','Dòng Ưu tiên','flag')}
        ${val('Nhãn',D.labels.map(id=>lchip(id)).join(''),'Thêm nhãn','open-labels','s312 s37','Dòng Nhãn','tag')}
      </div>
      ${created?`<div class="info" id="dInfo" data-t="s313 s44 p151" data-tn="Thông tin tạo / sửa">Tạo lúc ${t.created} · Sửa lúc ${t.updated}</div>`:`<div class="info" data-t="s136 s40" data-tn="Việc chưa được tạo">Việc sẽ được tạo khi bạn nhập tên.</div>`}
    </div>
    ${UI.menu&&UI.menu.kind==='detail'?`<div class="scrim" style="background:transparent" data-act="close-menu"></div><div class="menu" style="right:12px;top:52px" role="menu"><button class="danger" data-act="detail-del" ${created?'':'disabled'} data-t="s224 s234 f70 p163" data-tn="Xoá trong menu ⋯">${ic('trash')}Xoá việc</button></div>`:''}
  </div>`;
}
function settingsHTML(){
  return `<div class="page" data-t="x_settings s286 s287" data-tn="Cài đặt (chưa có mã SCR)">
    <div class="bar"><button class="cbtn trail" data-act="page-back" aria-label="Quay lại">${ic('back')}</button><span class="grow">Cài đặt</span><span class="sp"></span></div>
    <div class="dscroll"><div class="list-card">
      <button class="set-row" data-act="labelmgr" data-t="s286 s263 p177" data-tn="Cài đặt → Nhãn">${ic('tag')}Nhãn<span class="r">${S.labels.length}${ic('chev')}</span></button>
      <button class="set-row" data-act="drafts" data-t="s287 s38" data-tn="Cài đặt → Bản nháp">${ic('draft')}Bản nháp<span class="r">${S.archive.length}${ic('chev')}</span></button>
    </div></div></div>`;
}
function labelMgrHTML(){
  const L=[...S.labels].sort((a,b)=>a.name.localeCompare(b.name,'vi'));
  const cnt=id=>S.tasks.filter(t=>t.status!=='GONE'&&t.labels.includes(id)).length;
  return `<div class="page" data-t="s334 s264 f88" data-tn="SCR-06 Quản lý nhãn">
    <div class="bar"><button class="cbtn trail" data-act="page-back" aria-label="Quay lại">${ic('back')}</button><span class="grow">Nhãn</span><span class="sp"></span></div>
    <div class="dscroll">${L.length?`<div class="list-card" data-t="s338 p177" data-tn="Danh sách nhãn">${L.map(l=>`
      <div class="lrow">
        <button class="swbtn" data-act="pal" data-id="${l.id}" aria-label="Đổi màu nhãn ${esc(l.name)}" data-t="s342 s37 x_palette" data-tn="Chấm màu nhãn"><i style="background:${PALETTE[l.color]}"></i></button>
        <input value="${esc(l.name)}" maxlength="20" data-lid="${l.id}" aria-label="Tên nhãn" data-t="s339 s274 s275 p179" data-tn="Đổi tên inline">
        <span class="cnt">${cnt(l.id)} việc</span>
        <button class="cbtn" data-act="lab-del" data-id="${l.id}" aria-label="Xoá nhãn ${esc(l.name)}" data-t="s340 s402 s43 p181" data-tn="Xoá nhãn">${ic('trash')}</button>
      </div>
      ${UI.lerr===l.id?`<div class="lerr"><div class="msg-inline" data-t="s405 s274" data-tn="MSG-09">${ic('warn')}Nhãn này đã có</div></div>`:''}
      ${UI.pal===l.id?`<div class="palette" role="radiogroup" aria-label="Màu nhãn">${PALETTE.map((c,i)=>`<button style="background:${c}" data-act="pal-pick" data-id="${l.id}" data-c="${i}" aria-label="Màu ${i+1}" role="radio" aria-checked="${l.color===i}">${l.color===i?ic('check'):''}</button>`).join('')}</div>`:''}`).join('')}</div>`
      :`<div class="empty" data-t="s341 s242" data-tn="Màn trống SCR-06"><h3>Chưa có nhãn</h3>Chưa có nhãn. Nhãn được tạo khi bạn gán cho việc</div>`}
    </div></div>`;
}
function draftsHTML(){
  return `<div class="page" data-t="s344 f89" data-tn="SCR-10 Bản nháp lưu trữ">
    <div class="bar"><button class="cbtn trail" data-act="page-back" aria-label="Quay lại">${ic('back')}</button><span class="grow">Bản nháp</span><span class="sp"></span></div>
    <div class="dscroll drafts">${S.archive.length?`<div class="rows" data-t="s348" data-tn="Danh sách bản nháp">${S.archive.map(a=>`
      <div class="row-wrap" data-rid="${a.id}">
        <button class="row-del" data-act="draft-del" data-id="${a.id}" data-t="s350 x_draftdel" data-tn="Xoá bản nháp">${ic('trash')}Xoá</button>
        <div class="row" data-swipe="${a.id}">
          <button class="row-main" data-act="draft-restore" data-id="${a.id}" data-t="s349 s406 f89" data-tn="Chạm để khôi phục">
            <div class="row-title" style="${a.title?'':'color:var(--p-text2)'}">${a.title?esc(a.title):'Không có tiêu đề'}</div>
            <div class="meta">${a.due?`<span class="due">${ic('cal')}${dueLabel(a.due,a.time)}</span>`:''}${a.prio?`<span class="pflag p${a.prio}">${ic('flag')}${PR[a.prio]}</span>`:''}${a.labels.map(id=>lchip(id)).join('')}<span>Lưu lúc ${a.saved}</span></div>
          </button></div></div>`).join('')}</div>`
      :`<div class="empty" data-t="s351" data-tn="Màn trống SCR-10"><h3>Không có bản nháp nào</h3></div>`}
    </div></div>`;
}
function filterSheetHTML(){
  const f=UI.fpick, n=countFor(S.tab,f), L=[...S.labels].sort((a,b)=>a.name.localeCompare(b.name,'vi'));
  return `<div class="scrim" data-act="close-sheet" data-t="k157" data-tn="Đóng: giữ bộ lọc cũ"></div>
  <div class="sheet" role="dialog" aria-label="Bộ lọc và sắp xếp" data-t="k238 k153" data-tn="SCR-08 Bộ lọc & sắp xếp">
    <button class="grab" data-act="close-sheet" aria-label="Đóng"><i></i></button>
    <div class="sheet-body" id="fBody"><h3>Lọc ${TABNAME[S.tab]}</h3>
      <div class="fsec" data-t="k242 k167 k37 r139" data-tn="Nhãn · chọn nhiều"><h4>Nhãn</h4>
        ${L.length?`<div class="fopts">${L.map(l=>`<button class="fopt" data-act="f-label" data-id="${l.id}" aria-pressed="${f.labels.includes(l.id)}"><span class="dot" style="background:${PALETTE[l.color]}"></span>${esc(l.name)}</button>`).join('')}</div>`:`<p style="margin:0;color:var(--p-text2)">Chưa có nhãn</p>`}</div>
      <div class="fsec" data-t="k243 k37 r139" data-tn="Ưu tiên · chọn nhiều"><h4>Ưu tiên</h4><div class="fopts">
        ${[3,2,1,0].map(p=>`<button class="fopt" data-act="f-prio" data-p="${p}" aria-pressed="${f.prios.includes(p)}"><span class="pflag p${p}" style="${p?'':'color:var(--pr-0)'}">${ic('flag')}</span>${PR[p]}</button>`).join('')}</div></div>
      <div class="fsec" id="fSort" data-t="k244 k36 ds9 f137 r151" data-tn="Sắp xếp · radio"><h4>Sắp xếp</h4>
        ${['due','prio','new'].map(k=>`<button class="opt" role="radio" aria-checked="${f.sort===k}" data-act="f-sort" data-k="${k}"><span class="radio ${f.sort===k?'on':''}"></span>${SORTNAME[k]}${k==='due'?' <span style="color:var(--p-text2);font-size:13px">(mặc định)</span>':''}</button>`).join('')}</div>
    </div>
    <div class="sheet-foot"><button class="textbtn" data-act="f-reset" data-t="k245" data-tn="Đặt lại">Đặt lại</button><button class="primary" data-act="f-apply" data-t="k246 k155 k157 f131 f132 dl11" data-tn='Nút "Xem {n} việc"'>Xem ${n} việc</button></div></div>`;
}
function searchHTML(){
  const s=UI.search, R=searchHits(), anyF=s.status!=='all'||s.labels.length||s.prios.length;
  const ST={all:'Tất cả',open:'Chưa xong',done:'Đã xong'};
  const lblTxt=s.labels.length?s.labels.map(id=>lab(id)?lab(id).name:'').join(', '):'Nhãn';
  const prTxt=s.prios.length?'Ưu tiên: '+s.prios.map(p=>PR[p].toLowerCase()).join(', '):'Ưu tiên';
  let body;
  if(!R) body=`<div class="shint" data-t="k253 k72 f145" data-tn="Gợi ý ban đầu (CHUA_NHAP)">${ic('search','ico')}<div style="margin-top:8px">Gõ để tìm trong tất cả việc, kể cả việc đã xong</div></div>`;
  else if(!R.open.length&&!R.done.length) body=`<div class="empty" data-t="k257 k209 k300 dk12 r167" data-tn="MSG-20 · Không có kết quả"><div class="eic">${ic('search')}</div><h3>Không tìm thấy việc nào cho "${esc(s.applied.trim())}".</h3><div>Thử từ khoá khác hoặc kiểm tra chính tả</div></div>`;
  else body=(R.open.length?`<div class="group-h" role="heading" aria-level="3" data-t="k255 k39 dk10" data-tn='Nhóm "Chưa xong"'>Chưa xong <span class="n">${R.open.length}</span></div><div class="rows">${R.open.map(t=>rowHTML(t,{q:s.applied.trim()})).join('')}</div>`:'')+
    (R.done.length?`<div class="group-h" role="heading" aria-level="3" data-t="k256 k39 dk10 r163" data-tn='Nhóm "Đã xong"'>Đã xong <span class="n">${R.done.length}</span></div><div class="rows">${R.done.map(t=>rowHTML(t,{q:s.applied.trim(),showDay:true})).join('')}</div>`:'');
  const m=UI.menu&&UI.menu.kind&&UI.menu.kind.startsWith('s-')?UI.menu.kind:null;
  let menu='';
  if(m==='s-status') menu=['all','open','done'].map(k=>`<button role="menuitemradio" aria-checked="${s.status===k}" data-act="s-status" data-k="${k}">${ST[k]}${s.status===k?`<span class="ck">${ic('check')}</span>`:''}</button>`).join('');
  if(m==='s-label') menu=S.labels.length?[...S.labels].sort((a,b)=>a.name.localeCompare(b.name,'vi')).map(l=>`<button role="menuitemcheckbox" aria-checked="${s.labels.includes(l.id)}" data-act="s-label" data-id="${l.id}"><span class="sw" style="width:12px;height:12px;border-radius:50%;background:${PALETTE[l.color]}"></span>${esc(l.name)}${s.labels.includes(l.id)?`<span class="ck">${ic('check')}</span>`:''}</button>`).join(''):`<button disabled>Chưa có nhãn</button>`;
  if(m==='s-prio') menu=[3,2,1,0].map(p=>`<button role="menuitemcheckbox" aria-checked="${s.prios.includes(p)}" data-act="s-prio" data-p="${p}"><span class="pflag p${p}" style="${p?'':'color:var(--pr-0)'}">${ic('flag')}</span>${PR[p]}${s.prios.includes(p)?`<span class="ck">${ic('check')}</span>`:''}</button>`).join('');
  const left={'s-status':16,'s-label':120,'s-prio':150}[m]||16;
  return `<div class="page" role="region" aria-label="Tìm kiếm" data-t="k248 k199 dk9" data-tn="SCR-09 Tìm kiếm">
    <div class="sbar"><label class="field" data-t="k252 k38" data-tn="Ô tìm kiếm">${ic('search')}<input id="sQ" placeholder="Tìm việc, ghi chú, nhãn" value="${esc(s.q)}" aria-label="Tìm việc, ghi chú, nhãn" autocomplete="off">${s.q?`<button class="x" data-act="s-clear" aria-label="Xoá từ khoá" data-t="k252 k211" data-tn="Nút ✕ xoá từ khoá">${ic('x')}</button>`:''}</label>
      <button class="textbtn" data-act="search-cancel" data-t="k252 k39" data-tn="Nút Huỷ đóng màn">Huỷ</button></div>
    <div class="schips" data-t="k254 k39 dk11 f147 x_smenu" data-tn="Lọc kèm">
      <button class="schip ${s.status!=='all'?'set':''}" data-act="s-menu" data-k="s-status" aria-haspopup="menu">${s.status==='all'?'Trạng thái':ST[s.status]}${ic('chev')}</button>
      <button class="schip ${s.labels.length?'set':''}" data-act="s-menu" data-k="s-label" aria-haspopup="menu">${esc(lblTxt)}${ic('chev')}</button>
      <button class="schip ${s.prios.length?'set':''}" data-act="s-menu" data-k="s-prio" aria-haspopup="menu">${esc(prTxt)}${ic('chev')}</button>
      ${anyF?`<button class="fclear" data-act="s-clearf" data-t="k254" data-tn='"Xoá lọc" lọc kèm'>Xoá lọc</button>`:''}
    </div>
    <div class="dscroll" id="sScroll" style="padding-bottom:${s.kbd?'24':'180'}px">${body}</div>
    ${s.kbd?`<div class="kbd" data-t="k199" data-tn="Bàn phím bật sẵn">
      <div class="kr" aria-hidden="true">${'qwertyuiop'.split('').map(c=>`<span class="k">${c}</span>`).join('')}</div>
      <div class="kr" aria-hidden="true">${'asdfghjkl'.split('').map(c=>`<span class="k">${c}</span>`).join('')}</div>
      <div class="kr" aria-hidden="true"><span class="k fn">⇧</span>${'zxcvbnm'.split('').map(c=>`<span class="k">${c}</span>`).join('')}<span class="k fn">⌫</span></div>
      <div class="kr"><span class="k fn" aria-hidden="true">123</span><span class="k w" aria-hidden="true">dấu cách</span><button class="k done" data-act="s-kbd">Tìm</button></div></div>`:''}
    ${m?`<div class="scrim" style="background:transparent" data-act="close-menu"></div><div class="menu" style="left:${left}px;top:112px" role="menu">${menu}</div>`:''}
  </div>`;
}
function dialogHTML(){
  const g=UI.dialog;
  return `<div class="scrim" style="z-index:34"></div><div class="dialog" role="alertdialog" aria-modal="true" data-t="${g.t}" data-tn="${g.tn}"><p>${g.text}</p><div class="acts">${g.cancel?`<button data-act="dlg-cancel">${g.cancel}</button>`:''}<button class="${g.danger?'danger':'ok'}" data-act="dlg-ok">${g.ok}</button></div></div>`;
}
function render(){
  const focus=document.activeElement&&document.activeElement.id, sel=focus&&document.activeElement.selectionStart;
  let h=`<div class="status"><span>${clock()}</span><span class="island"></span><span>5G</span></div>`+listHTML();
  if(UI.search&&(UI.page==='search'||(UI.page==='detail'&&UI.detail&&UI.detail.from==='search'))) h+=searchHTML();
  if(UI.page==='detail') h+=detailHTML();
  if(UI.page==='settings'||UI.page==='labelmgr'||UI.page==='drafts') h+=settingsHTML();
  if(UI.page==='labelmgr') h+=labelMgrHTML();
  if(UI.page==='drafts') h+=draftsHTML();
  if(UI.add&&!UI.page) h+=addSheetHTML();
  if(UI.sheet==='due') h+=dueSheetHTML();
  if(UI.sheet==='labels') h+=labelSheetHTML();
  if(UI.sheet==='filter') h+=filterSheetHTML();
  if(UI.menu&&UI.menu.kind==='prio') h+=prioMenuHTML();
  if(UI.snack) h+=`<div class="snack" role="status" data-t="${UI.snack.t}" data-tn="Snackbar hoàn tác"><span>${esc(UI.snack.text)}</span><button data-act="undo">Hoàn tác</button><span class="bar"><i></i></span></div>`;
  if(UI.toast) h+=`<div class="toast ${UI.toast.view?'':'plain'}" role="status" data-t="${UI.toast.t}" data-tn="Thông báo">${esc(UI.toast.text)}${UI.toast.view?`<button data-act="toast-view">Xem</button>`:''}</div>`;
  if(UI.dialog) h+=dialogHTML();
  phone.innerHTML=h;
  if(selKeys&&UI.selEl){const el=[...phone.querySelectorAll('[data-tn]')].find(e=>e.dataset.tn===UI.selEl);if(el) el.classList.add('trace-sel')}
  if(focus){const el=document.getElementById(focus); if(el){el.focus(); try{el.setSelectionRange(sel,sel)}catch(e){}}}
  autosize();
}
function autosize(){phone.querySelectorAll('textarea.add-title,textarea.dtitle').forEach(t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'})}

/* ============ Thông báo ============ */
let snackTimer=null, toastTimer=null;
function finalizeSnack(){ if(UI.snack){ clearTimeout(snackTimer); UI.snack.commit&&UI.snack.commit(); UI.snack=null; } }
function snack(text,t,undo,commit,extra){ finalizeSnack(); UI.snack={text,t,undo,commit,...(extra||{})}; snackTimer=setTimeout(()=>{finalizeSnack();render()},5000); }
function toast(text,t,view){ clearTimeout(toastTimer); UI.toast={text,t,view}; toastTimer=setTimeout(()=>{UI.toast=null;render()},view?4000:2600); }

/* ============ Nhật ký ============ */
function log(step,text,refs){
  logs.unshift({time:clock(),step,text,refs}); if(logs.length>40) logs.pop();
  if(step){hitSteps.add(step); nowStep=step}
  renderPanel();
}

/* ============ Hành động ============ */
function defaults(){ const f=pref(S.tab); return {title:'',due:S.tab==='today'?TODAY:S.tab==='upcoming'?addDays(TODAY,1):null,time:null,prio:0,labels:f.labels.length===1?[f.labels[0]]:[],err:false,isDraft:false} }
function openAdd(){
  if(S.draft){ UI.add={...S.draft,err:false,isDraft:true}; S.draft=null; log('F1.1.1','Mở Thêm nhanh, điền lại bản nháp còn hạn',['s84','s38','s300','p200']); }
  else { UI.add=defaults(); log('F1.1.1',`Mở Thêm nhanh từ ${TABNAME[S.tab]}`+(UI.add.due?`, chip hạn mặc định ${dueLabel(UI.add.due)}`:', không hạn mặc định'),['f52','s120','s121','s39','p123']); }
  render(); setTimeout(()=>{const t=document.getElementById('addTitle'); t&&t.focus()},30);
}
function isDefault(a){const z=defaults();return !a.title.trim()&&a.due===z.due&&!a.time&&!a.prio&&!a.labels.length}
function closeAdd(){
  const a=UI.add;
  if(a.title.trim()){ S.draft={title:a.title,due:a.due,time:a.time,prio:a.prio,labels:[...a.labels],note:'',saved:stamp()}; log('F1.1.5','Đóng Thêm nhanh khi còn chữ → giữ bản nháp (12 giờ)',['f56','s126','s82','s135','p127']); }
  else log('F1.1.5','Đóng Thêm nhanh khi ô trống',['s126','f56']);
  UI.add=null; render();
}
function makeTask(a){ const t={id:'t'+(++seq),title:a.title.trim(),note:a.note||'',due:a.due,time:a.time,prio:a.prio,labels:[...a.labels],status:'OPEN',created:stamp(),updated:stamp(),ord:seq}; S.tasks.push(t); S.everHad=true; return t; }
function saveAdd(viaKey){
  const a=UI.add;
  if(!a.title.trim()){ a.err=true; render(); const s=phone.querySelector('.sheet'); s&&s.classList.add('shake'); log('F1.1.2','Bấm Xong khi tiêu đề trống → rung nhẹ, MSG-01',['s142','s397','s33']); return; }
  if(S.storageFull){ UI.dialog={text:'Không lưu được vì bộ nhớ thiết bị đã đầy. Vui lòng giải phóng dung lượng rồi thử lại',ok:'Đã hiểu',t:'s403 s146',tn:'MSG-07'}; log('F1.1.4','Lưu thất bại do bộ nhớ đầy → MSG-07, giữ nội dung',['s146','s403']); render(); return; }
  const t=makeTask(a); UI.flash=t.id;
  const home=homeTab(t), fits=inTab(t,S.tab);
  log('F1.1.4',`${viaKey?'Phím Xong':'Nút Lưu'}: tạo "${t.title.slice(0,30)}"`+(fits?' trong danh sách đang mở':` → thuộc ${TABNAME[home]}, hiện MSG-03`),fits?['f55','s124','s125','s81','p125']:['f55','s125','s132','s399','p129','dt10']);
  if(!fits) toast(`Đã thêm vào ${TABNAME[home]}`,'s399 s132 p129',home);
  UI.add=defaults(); render(); setTimeout(()=>{const x=document.getElementById('addTitle');x&&x.focus()},30);
  setTimeout(()=>{UI.flash=null},1300);
}
function openDetail(id,fromAdd){
  if(id){const t=S.tasks.find(x=>x.id===id); UI.detail={id,title:t.title,note:t.note,due:t.due,time:t.time,prio:t.prio,labels:[...t.labels],lastValid:t.title,origTab:S.tab}; }
  else UI.detail={id:null,title:fromAdd.title,note:'',due:fromAdd.due,time:fromAdd.time,prio:fromAdd.prio,labels:[...fromAdd.labels],lastValid:'',origTab:S.tab};
  UI.page='detail'; render();
}
let saveTimer=null;
function scheduleSave(){
  UI.detail.saving=true; const st=document.getElementById('savedState'); if(st) st.textContent='Đang lưu…';
  clearTimeout(saveTimer); saveTimer=setTimeout(commitDetail,500);
}
function commitDetail(){
  const D=UI.detail; if(!D) return; D.saving=false; clearTimeout(saveTimer);
  if(S.storageFull){ UI.dialog={text:'Không lưu được vì bộ nhớ thiết bị đã đầy. Vui lòng giải phóng dung lượng rồi thử lại',ok:'Đã hiểu',t:'s403 s195',tn:'MSG-07'}; log('F1.4.2','Tự lưu thất bại → MSG-07',['s195','s403']); render(); return; }
  const valid=D.title.trim().length>0;
  if(!D.id){
    if(!valid){ render(); return; }
    const t=makeTask(D); D.id=t.id; D.lastValid=t.title; log('F1.1.6','Lần tự lưu đầu tiên có tiêu đề hợp lệ → việc được tạo',['s136','s40','s33']); render(); return;
  }
  const t=S.tasks.find(x=>x.id===D.id);
  if(valid){ t.title=D.title.trim(); D.lastValid=t.title; }
  t.note=D.note; t.due=D.due; t.time=D.time; t.prio=D.prio; t.labels=[...D.labels]; t.updated=stamp();
  log('F1.4.2','Tự lưu sau 500 ms, cập nhật "Sửa lúc"',['s40','s179','s313','p151']);
  const st=document.getElementById('savedState'); if(st) st.innerHTML=ic('cloud')+'Đã lưu';
  const inf=document.getElementById('dInfo'); if(inf) inf.textContent=`Tạo lúc ${t.created} · Sửa lúc ${t.updated}`;
}
function detailBack(){
  const D=UI.detail; if(D.saving) commitDetail();
  if(!D.id){
    if(!D.title.trim()){ S.draft={title:'',due:D.due,time:D.time,prio:D.prio,labels:[...D.labels],note:D.note,saved:stamp()}; log('F1.1.6','Rời Chi tiết khi tiêu đề vẫn trống → không tạo việc, giữ thành bản nháp',['s41','s136']); }
    UI.page=D.from||null; UI.detail=null; render(); return;
  }
  const t=S.tasks.find(x=>x.id===D.id);
  if(!D.title.trim()){ t.title=D.lastValid; toast('Tên công việc không được để trống, đã giữ tên cũ','s398 s41 s187 p153'); log('F1.4.3','Rời màn khi tiêu đề trống → khôi phục tên cũ, MSG-02',['s41','s187','s398','p153']); }
  UI.page=D.from||null; UI.detail=null;
  if(D.from==='search'){ log('F3.3.4','Quay lại Tìm kiếm, giữ nguyên từ khoá; kết quả cập nhật tại chỗ',['k203','k212']); render(); return; }
  if(t.status==='OPEN' && S.tab!=='done' && !inTab(t,S.tab)){ const h=homeTab(t); toast(`Đã thêm vào ${TABNAME[h]}`,'s399 s188 p155',h); log('F1.4.4',`Việc rời ${TABNAME[S.tab]} sau khi đổi hạn → MSG-03 (câu "Đã thêm vào" — xem Đối chiếu)`,['s188','s399','p155']); }
  else log('F1.4.1','Quay lại danh sách, việc ở vị trí mới theo sắp xếp',['s181']);
  render();
}
function deleteTask(id,from){
  const t=S.tasks.find(x=>x.id===id); const prev=t.status; t.status='DELETING';
  const title=t.title.length>30?t.title.slice(0,30)+'…':t.title;
  snack(`Đã xoá "${title}"`,'s404 s226 s355 s42',()=>{t.status=prev; log('F1.2.3','Hoàn tác trong 5 giây → việc về đúng vị trí cũ',['s233','f68','p169'])},()=>{t.status='GONE'; log(null,'Hết thời gian hoàn tác → xoá vĩnh viễn',['s42','s71'])});
  log(from==='detail'?'F1.2.4':'F1.2.2', from==='detail'?'Xoá từ menu ⋯ → đóng Chi tiết rồi mới hiện snackbar MSG-08':'Bấm Xoá → ẩn việc, snackbar MSG-08 · Hoàn tác',from==='detail'?['f70','s234','s404']:['f67','s226','s404','dx10','p167']);
}
/* ---- TN02: hoàn thành, mở lại, xoá tất cả ---- */
const CT={}; /* việc đang DANG_HOAN_THANH → timer 1 giây */
function buzz(){ try{ if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)) navigator.vibrate(12) }catch(_){} } /* rung nhẹ BR-13 */
function nowMin(){ return NOW_MIN+Math.floor((Date.now()-START)/60000) }
function isLate(t){ if(!t.due) return false; const n=diff(TODAY,t.due); if(n>0) return true; if(n<0) return false; return nowMin()>(t.time?tmin(t.time):23*60+59); }
function reopenRaw(t){ t.status='OPEN'; t.doneDay=null; t.doneTime=null; t.late=false; }
function complete(id,src){
  const t=S.tasks.find(x=>x.id===id); if(!t||t.status!=='OPEN') return;
  if(CT[id]){ clearTimeout(CT[id]); delete CT[id]; render(); log('F2.1.2','Chạm lại trong 1 giây → huỷ, không lưu, không hiện snackbar',['f100','h106','h32','q116']); return; }
  CT[id]=setTimeout(()=>finishComplete(id,src),1000);
  buzz();
  render();
  log('F2.1.1',(src==='swipe'?'Vuốt phải quá 40%':'Chạm ô tròn')+` "${shortTitle(t.title)}" → ô đầy, gạch ngang, rung nhẹ; còn ở chỗ cũ 1 giây`,src==='swipe'?['f99','h31','h209','h96','q114']:['f99','h32','h57','h96','h206','q114']);
}
function finishComplete(id,src){
  delete CT[id]; const t=S.tasks.find(x=>x.id===id); if(!t||t.status!=='OPEN'){ render(); return; }
  if(S.storageFull){ UI.dialog={text:'Không lưu được vì bộ nhớ thiết bị đã đầy. Vui lòng giải phóng dung lượng rồi thử lại',ok:'Đã hiểu',t:'s403 h116',tn:'MSG-07'}; log('F2.1.3','Lưu thất bại → hoàn nguyên về CHUA_XONG, MSG-07',['h116','s403']); render(); return; }
  if(UI.snack&&UI.snack.kind==='complete') log('F2.1.3','Hoàn thành việc khác khi snackbar còn → việc trước chốt DA_XONG, snackbar mới',['h110','h37']);
  const home=homeTab(t);
  t.status='DONE'; t.doneDay=TODAY; t.doneTime=clock(); t.late=isLate(t); t.updated=stamp();
  snack(`Đã hoàn thành "${shortTitle(t.title)}"`,'h253 h33 h99 h58 s355',
    ()=>{ reopenRaw(t); log('F2.1.4','Bấm Hoàn tác trong 5 giây → về CHUA_XONG, đúng vị trí cũ',['h107','h34']); },
    ()=>{ log(null,'Hết 5 giây → giữ DA_XONG, cập nhật badge',['h100','h59','k40']);
          if(S.tab===home&&!tabTasks(home).length&&home==='today') log('F2.1.5','Việc cuối của Hôm nay → màn trống MSG-16',['f102','h109','k296']); },
    {kind:'complete',home});
  log('F2.1.3',`Sau 1 giây: lưu DA_XONG, ghi completed_at ${t.doneTime}${t.late?', xong trễ (completed_at > hạn)':''}; rời danh sách, snackbar MSG-10`,['f101','h98','h99','h33','h253','q118'].concat(t.late?['h219']:[]));
  render();
}
function reopen(id,from){
  const t=S.tasks.find(x=>x.id===id); if(!t||t.status!=='DONE') return;
  const wasLate=t.late; reopenRaw(t); t.updated=stamp(); const home=homeTab(t), over=overdue(t);
  toast(`Đã chuyển về ${TABNAME[home]}`,'h254 h145 dd10');
  log('F2.2.'+(over?'3':'2'),`Bỏ tích "${shortTitle(t.title)}" → CHUA_XONG, MSG-11 "Đã chuyển về ${TABNAME[home]}"${over?' · hạn đã qua nên vào nhóm Quá hạn':''}${wasLate?' · xoá cờ Xong trễ':''}`,over?['h153','h34','h254','q146']:['f111','h144','h145','h254','h34','dd10','q144']);
  render();
}
function clearDone(){
  const L=doneTasks(), n=L.length; UI.menu=null; if(!n) return;
  UI.dialog={text:`Xoá ${n} việc đã hoàn thành? Bạn có 5 giây để hoàn tác.`,cancel:'Huỷ',ok:'Xoá',danger:true,t:'h255 h179 h36 dc10 f119',tn:'MSG-12',
    onok:()=>{ L.forEach(t=>t.status='CLEARING');
      snack(`Đã xoá ${n} việc`,'h256 h181 h36 dc11',()=>{ L.forEach(t=>t.status='DONE'); log('F2.3.3','Bấm Hoàn tác → hiện lại toàn bộ việc đã xong',['h187']); },()=>{ L.forEach(t=>t.status='GONE'); log(null,'Hết 5 giây → xoá vĩnh viễn, màn trống MSG-14',['h181','h257']); });
      log('F2.3.2',`Xác nhận → ẩn ${n} việc, snackbar MSG-13 · Hoàn tác 5 giây`,['f120','h181','h256','dc11']); }};
  log('F2.3.1',`Menu ⋯ → "Xoá tất cả việc đã xong" → popup MSG-12 với ${n} việc`,['f119','h178','h179','h255','dc9','dc10']);
  render();
}
/* ---- TN03: lọc, sắp xếp, tìm kiếm, tải ---- */
function openFilter(sortFocus){
  const f=pref(S.tab); UI.fpick={labels:[...f.labels],prios:[...f.prios],sort:f.sort}; UI.sheet='filter'; render();
  if(sortFocus){ const el=document.getElementById('fSort'); el&&el.scrollIntoView({block:'center'}); log('F3.2.1','Chạm nút "'+SORTNAME[f.sort]+'" → mở Bộ lọc & sắp xếp ở phần Sắp xếp',['f137','ds9','k244','x_sortbtn']); }
  else log('F3.1.1',`Bấm Lọc ở ${TABNAME[S.tab]} → mở Bộ lọc & sắp xếp với giá trị đang áp dụng`,['f130','k152','k153']);
}
function applyFilter(){
  const f=UI.fpick, old=pref(S.tab), n=countFor(S.tab,f);
  S.pref[S.tab]={labels:[...f.labels],prios:[...f.prios],sort:f.sort}; UI.sheet=null; UI.fpick=null;
  const parts=[]; if(f.labels.length) parts.push(f.labels.length+' nhãn'); if(f.prios.length) parts.push(f.prios.length+' mức ưu tiên');
  if(hasFilter(f)) log(n?'F3.1.3':'F3.1.4',`"Xem ${n} việc" → ${parts.join(' + ')} trên ${TABNAME[S.tab]}`+(n?', hiện hàng chip':' → MSG-19 + Xoá lọc'),n?['f132','k157','k231','k67','dl9','dl10']:['f133','k165','k68','k299']);
  else log('F3.1.3',`"Xem ${n} việc" → không lọc`,['k157','dl12']);
  if(f.sort!==old.sort) log('F3.2.2',`Sắp xếp ${SORTNAME[f.sort]}`+(f.sort==='due'?' (mặc định, nhóm theo ngày)':' → bỏ nhóm theo ngày, giữ nhóm Quá hạn'),f.sort==='due'?['k35','ds9']:['k36','ds14','r153','x_sortgroup']);
  render();
}
let searchTimer=null;
function openSearch(){ UI.search={q:'',applied:'',status:'all',labels:[],prios:[],kbd:true}; UI.page='search'; render(); setTimeout(()=>{const x=document.getElementById('sQ');x&&x.focus()},30);
  log('F3.3.1','Bấm Tìm → màn Tìm kiếm, bàn phím bật, gợi ý ban đầu',['f145','k198','k199','k253']); }
function runSearch(){ const s=UI.search; if(!s) return; s.applied=s.q; render();
  const R=searchHits();
  if(!R) log('F3.3.1','Xoá hết từ khoá → về CHUA_NHAP',['k211','k72']);
  else if(!R.open.length&&!R.done.length) log('F3.3.5',`Không có kết quả → MSG-20 nhắc lại từ khoá`,['f149','k209','k300']);
  else log('F3.3.2',`Sau 300 ms: ${R.open.length} chưa xong, ${R.done.length} đã xong; tô đậm phần khớp (bỏ dấu, không phân biệt hoa thường)`,['f146','k38','k201','k39','dk9','dk10']);
}
function loadList(err){ UI.loading=true; UI.loadErr=false; render(); log('UC-08.4','Đọc dữ liệu > 300 ms → skeleton 3 dòng',['k63']);
  setTimeout(()=>{ UI.loading=false; if(err){ UI.loadErr=true; log(null,'Đọc dữ liệu thất bại → màn lỗi + Thử lại',['k122','x_loaderr']); } else log('UC-08.1','Đọc xong → Hôm nay: nhóm Quá hạn, nhóm Hôm nay, badge',['k104','k105','k40']); render(); },1200); }
function openDue(ctx){
  const src=ctx==='add'?UI.add:UI.detail; const base=d(src.due||TODAY);
  UI.picker={ctx,due:src.due,time:src.time,had:!!src.due,month:{y:base.getFullYear(),m:base.getMonth()}}; UI.sheet='due';
  log('F1.1.3',`Mở Chọn hạn từ ${ctx==='add'?'Thêm nhanh':'Chi tiết'}`,['s133','s296','s310','f54']); render();
}
function openLabels(ctx){
  const src=ctx==='add'?UI.add:UI.detail; UI.picker={ctx,sel:[...src.labels],q:''}; UI.sheet='labels';
  log('F1.3.1',`Mở Chọn nhãn từ ${ctx==='add'?'Thêm nhanh':'Chi tiết'}`,['s326','s298','s312']); render();
  setTimeout(()=>{const q=document.getElementById('labQ');q&&q.focus()},30);
}
function closeSheet(){ if(UI.sheet==='filter') log(null,'Đóng Bộ lọc & sắp xếp → giữ bộ lọc cũ',['k157']); UI.sheet=null; UI.picker=null; UI.fpick=null; render(); refocusAdd(); }
function refocusAdd(){ if(UI.add&&!UI.page) setTimeout(()=>{const x=document.getElementById('addTitle');x&&x.focus()},30) }
function archiveDraft(dr){ S.archive.unshift({id:'a'+(++seq),...dr}); if(S.archive.length>20) S.archive.pop(); }

/* ============ Sự kiện máy ============ */
phone.addEventListener('click',e=>{
  if(trace){ const el=e.target.closest('[data-t]'); if(el){ e.preventDefault(); e.stopPropagation(); select(el.dataset.t.split(/\s+/),el.dataset.tn||'Thành phần',el); } return; }
  if(swipedRecently){return}
  const b=e.target.closest('[data-act]'); if(!b||b.disabled) return;
  const a=b.dataset.act, id=b.dataset.id;
  switch(a){
    case 'tab': { const k=b.dataset.tab; S.tab=k; UI.menu=null; closeRows(); render();
      if(k==='done') log('F2.2.1','Mở tab Đã xong → nhóm theo ngày hoàn thành + số việc',['f110','h143','h35','h218','dd9']);
      else { const f=pref(k); log(hasFilter(f)?'F3.1.6':'UC-08.2',`Mở tab ${TABNAME[k]}`+(hasFilter(f)?' → bộ lọc đã nhớ của tab hiện ngay thành hàng chip':''),hasFilter(f)?['k116','k37','r145']:(k==='upcoming'?['k107','k33','r127']:k==='all'?['k107','k34','r129']:['k104','k31'])); } break; }
    case 'complete': complete(id,b.classList.contains('row-done')?'swipe':'circle'); break;
    case 'reopen': reopen(id); break;
    case 'detail-complete': { const t=S.tasks.find(x=>x.id===UI.detail.id); if(!t) break;
      if(t.status==='DONE'){ reopenRaw(t); t.updated=stamp(); log('F2.1.6','Bỏ tích ở Chi tiết → mở lại, ở lại màn (không toast — xem Đối chiếu)',['h196','h34','x_detailtick']); }
      else { t.status='DONE'; t.doneDay=TODAY; t.doneTime=clock(); t.late=isLate(t); t.updated=stamp(); buzz();
        log('F2.1.6',`Tích ở Chi tiết → ở lại màn, "Đã hoàn thành lúc ${t.doneTime}", không snackbar`,['h108','q124','q126','x_donetime']); }
      render(); break; }
    case 'done-menu': UI.menu={kind:'done'}; render(); break;
    case 'clear-done': clearDone(); break;
    case 'collapse': { const n=tabTasks(S.tab).filter(t=>matchF(t,pref(S.tab))).filter(overdue).length; const open=overOpen(S.tab,n); S.collapse[S.tab]=open; render();
      log('UC-08.3',`${open?'Thu gọn':'Mở rộng'} nhóm Quá hạn (${n} việc), nhớ lựa chọn cho ${TABNAME[S.tab]}`,['k32','k232']); break; }
    case 'empty-add': openAdd(); log(null,'Bấm nút ở màn trống → mở Thêm nhanh',['k113','r119']); break;
    case 'retry': loadList(false); break;
    case 'open-filter': openFilter(false); break;
    case 'open-sort': openFilter(true); break;
    case 'f-label': { const f=UI.fpick; f.labels=f.labels.includes(id)?f.labels.filter(x=>x!==id):[...f.labels,id]; render(); log('F3.1.2',`Chọn nhãn → "Xem ${countFor(S.tab,f)} việc" cập nhật ngay (nhãn với nhau là HOẶC)`,['f131','k155','k37']); break; }
    case 'f-prio': { const f=UI.fpick, p=+b.dataset.p; f.prios=f.prios.includes(p)?f.prios.filter(x=>x!==p):[...f.prios,p]; render(); log('F3.1.2',`Chọn ưu tiên → "Xem ${countFor(S.tab,f)} việc" (VÀ với nhãn)`,['f131','k155','k37']); break; }
    case 'f-sort': UI.fpick.sort=b.dataset.k; render(); break;
    case 'f-reset': UI.fpick={labels:[],prios:[],sort:'due'}; render(); log('F3.1.2','Đặt lại → bỏ chọn nhãn, ưu tiên; sắp xếp về Theo hạn',['k245']); break;
    case 'f-apply': applyFilter(); break;
    case 'chip-rm': { const f=pref(S.tab); if(b.dataset.k==='l') f.labels=f.labels.filter(x=>x!==b.dataset.v); else f.prios=f.prios.filter(x=>x!==+b.dataset.v); render(); log('F3.1.5','Bấm ✕ trên chip → bỏ giá trị đó, lọc lại ngay',['k163']); break; }
    case 'clear-filter': { const f=pref(S.tab); f.labels=[]; f.prios=[]; render(); log('F3.1.5','Xoá lọc → bỏ mọi bộ lọc, cách sắp xếp giữ nguyên',['k164','f133']); break; }
    case 'search': openSearch(); break;
    case 'search-cancel': UI.page=null; UI.search=null; UI.menu=null; render(); log(null,'Huỷ → đóng Tìm kiếm, bộ lọc tìm kiếm không được nhớ',['k252','k39']); break;
    case 's-clear': UI.search.q=''; clearTimeout(searchTimer); runSearch(); setTimeout(()=>{const x=document.getElementById('sQ');x&&x.focus()},30); break;
    case 's-kbd': UI.search.kbd=false; clearTimeout(searchTimer); runSearch(); break;
    case 's-menu': UI.menu={kind:b.dataset.k}; UI.search.kbd=false; render(); break;
    case 's-status': UI.search.status=b.dataset.k; UI.menu=null; render(); log('F3.3.3','Lọc kèm Trạng thái: '+({all:'Tất cả',open:'Chưa xong',done:'Đã xong'})[b.dataset.k],['f147','k254','k39']); break;
    case 's-label': { const s2=UI.search; s2.labels=s2.labels.includes(id)?s2.labels.filter(x=>x!==id):[...s2.labels,id]; render(); log('F3.3.3','Lọc kèm Nhãn',['f147','k254','k39']); break; }
    case 's-prio': { const s2=UI.search, p=+b.dataset.p; s2.prios=s2.prios.includes(p)?s2.prios.filter(x=>x!==p):[...s2.prios,p]; render(); log('F3.3.3','Lọc kèm Ưu tiên',['f147','k254','k39']); break; }
    case 's-clearf': Object.assign(UI.search,{status:'all',labels:[],prios:[]}); render(); log('F3.3.3','Xoá lọc kèm',['k254']); break;
    case 'add': openAdd(); break;
    case 'add-close': closeAdd(); break;
    case 'add-save': saveAdd(false); break;
    case 'add-done': saveAdd(true); break;
    case 'add-clear-due': UI.add.due=null; UI.add.time=null; log('F1.1.3','Bỏ chip hạn bằng ✕',['p123','s296']); render(); refocusAdd(); break;
    case 'add-rm-label': UI.add.labels=UI.add.labels.filter(x=>x!==id); render(); refocusAdd(); break;
    case 'open-due': openDue(b.dataset.ctx); break;
    case 'open-labels': openLabels(b.dataset.ctx); break;
    case 'open-prio': { const src=b.dataset.ctx==='add'?UI.add:UI.detail; UI.menu={kind:'prio',ctx:b.dataset.ctx,cur:src.prio}; log('F1.1.3','Mở menu Ưu tiên 4 mức (không phải màn riêng)',['s297','s36','f54']); render(); break; }
    case 'prio-pick': { const p=+b.dataset.p; const ctx=UI.menu.ctx; UI.menu=null; if(ctx==='add'){UI.add.prio=p; render(); refocusAdd();} else {UI.detail.prio=p; render(); scheduleSave();} log('F1.1.3',`Chọn ưu tiên ${PR[p]}`,['s297','s36']); break; }
    case 'close-menu': UI.menu=null; render(); refocusAdd(); break;
    case 'close-sheet': closeSheet(); break;
    case 'due-pick': UI.picker.due=b.dataset.d; render(); if(diff(b.dataset.d,TODAY)<0) log('F1.1.3','Chọn ngày đã qua → ghi chú "Việc sẽ hiện là quá hạn"',['s321','p202','s35']); break;
    case 'due-month': { const m=UI.picker.month; const x=new Date(m.y,m.m+ +b.dataset.dir,1); UI.picker.month={y:x.getFullYear(),m:x.getMonth()}; render(); break; }
    case 'due-time': UI.picker.time=UI.picker.time===null?'09:00':null; render(); break;
    case 'due-clear': { const src=UI.picker.ctx==='add'?UI.add:UI.detail; src.due=null; src.time=null; const ctx=UI.picker.ctx; UI.sheet=null; UI.picker=null; render(); if(ctx==='detail') scheduleSave(); else refocusAdd(); log('F1.1.3','Bỏ hạn',['s323']); break; }
    case 'due-ok': { const tm=document.getElementById('dueTime'); if(tm&&UI.picker.time!==null) UI.picker.time=tm.value||'09:00';
      const src=UI.picker.ctx==='add'?UI.add:UI.detail; src.due=UI.picker.due; src.time=UI.picker.time; const ctx=UI.picker.ctx; UI.sheet=null; UI.picker=null;
      log('F1.1.3',`Chọn hạn ${dueLabel(src.due,src.time)} → quay về ${ctx==='add'?'ô nhập, bàn phím bật lại':'Chi tiết'}`,['s324','s133','p135']); render(); if(ctx==='detail') scheduleSave(); else refocusAdd(); break; }
    case 'lab-toggle': { const s=UI.picker.sel; UI.picker.sel=s.includes(id)?s.filter(x=>x!==id):[...s,id]; if(UI.picker.sel.length>=3) log('F1.3.1','Đủ 3 nhãn → các nhãn khác disabled, MSG-04',['s144','s400','s331']); render(); break; }
    case 'lab-create': { const name=UI.picker.q.trim(); const used=S.labels.map(l=>l.color); let c=PALETTE.findIndex((_,i)=>!used.includes(i)); if(c<0) c=S.labels.length%12;
      const l={id:'l'+(++seq),name,color:c}; S.labels.push(l); UI.picker.sel.push(l.id); UI.picker.q='';
      log('F1.3.2',`Tạo nhãn "${name}", tự nhận màu ${c+1}, chọn sẵn`,['f79','s134','s37','dn10','x_palette']); render(); break; }
    case 'lab-ok': { const src=UI.picker.ctx==='add'?UI.add:UI.detail; src.labels=[...UI.picker.sel]; const ctx=UI.picker.ctx; UI.sheet=null; UI.picker=null; log('F1.3.3','Bấm Xong → chip nhãn trên '+(ctx==='add'?'ô nhập':'Chi tiết'),['f80','s332']); render(); if(ctx==='detail') scheduleSave(); else refocusAdd(); break; }
    case 'expand': { const a=UI.add; UI.add=null;
      if(a.title.trim()){ const t=makeTask(a); log('F1.1.6','Mở rộng khi tiêu đề hợp lệ → tạo việc ngay, sang Chi tiết',['s136','s299','p141']); openDetail(t.id); }
      else { log('F1.1.6','Mở rộng khi tiêu đề trống → sang Chi tiết, việc chưa được tạo',['s136','s40','s307','s313']); openDetail(null,a); } break; }
    case 'open': { const from=UI.page==='search'?'search':null; if(from) UI.search.kbd=false; openDetail(id); UI.detail.from=from;
      if(from) log('F3.3.4','Chạm kết quả → mở Chi tiết',['f148','k203']); else if(S.tab==='done') log('F2.2.4','Chạm việc đã xong → Chi tiết, sửa được, không đổi trạng thái',['h152']); else log('F1.4.1','Chạm việc → mở Chi tiết',['s176','s283','p149']); render(); break; }
    case 'detail-back': detailBack(); break;
    case 'detail-menu': UI.menu={kind:'detail'}; render(); break;
    case 'detail-del': { const did=UI.detail.id; UI.menu=null; UI.page=UI.detail.from||null; UI.detail=null; clearTimeout(saveTimer); deleteTask(did,'detail'); render(); break; }
    case 'del': deleteTask(id,'list'); if(S.tasks.find(x=>x.id===id).doneDay) log('F2.2.5','Vuốt trái việc đã xong → Xoá như TN01, MSG-08',['h135','q158','s404']); closeRows(); render(); break;
    case 'undo': { const s=UI.snack; clearTimeout(snackTimer); UI.snack=null; s.undo&&s.undo(); render(); break; }
    case 'toast-view': { S.tab=UI.toast.view; UI.toast=null; UI.add=null; render(); log(null,'Bấm "Xem" → mở danh sách chứa việc',['s132','p129']); break; }
    case 'settings': UI.page='settings'; render(); log('F1.5.1','Mở Cài đặt (màn chưa có mã SCR)',['x_settings','s286','s287']); break;
    case 'page-back': UI.page=UI.page==='settings'?null:'settings'; UI.pal=null; UI.lerr=null; render(); break;
    case 'labelmgr': UI.page='labelmgr'; render(); log('F1.5.1','Cài đặt → Nhãn: danh sách nhãn kèm số việc',['s263','s264','s338','p177']); break;
    case 'drafts': UI.page='drafts'; render(); log('F1.5.4','Cài đặt → Bản nháp',['s287','s344']); break;
    case 'pal': UI.pal=UI.pal===id?null:id; render(); break;
    case 'pal-pick': lab(id).color=+b.dataset.c; UI.pal=null; render(); log('F1.5.2',`Đổi màu nhãn "${lab(id).name}"`,['s342','s37','x_palette']); break;
    case 'lab-del': { const l=lab(id), n=S.tasks.filter(t=>t.status!=='GONE'&&t.labels.includes(id)).length;
      UI.dialog={text:`Xoá nhãn "${esc(l.name)}"? Nhãn sẽ được gỡ khỏi ${n} việc, các việc vẫn được giữ.`,cancel:'Huỷ',ok:'Xoá nhãn',danger:true,t:'s402 s43 p181',tn:'MSG-06',
        onok:()=>{S.tasks.forEach(t=>t.labels=t.labels.filter(x=>x!==id)); S.labels=S.labels.filter(x=>x.id!==id); log('F1.5.3',`Xoá nhãn "${l.name}" → gỡ khỏi ${n} việc, không xoá việc`,['s268','s43','p181'])}};
      log('F1.5.3','Bấm xoá nhãn → MSG-06 xác nhận kèm số việc',['s340','s402']); render(); break; }
    case 'draft-restore': { const dr=S.archive.find(x=>x.id===id);
      const go=()=>{ S.archive=S.archive.filter(x=>x!==dr); UI.page=null; UI.add={title:dr.title,due:dr.due,time:dr.time,prio:dr.prio,labels:[...dr.labels],err:false,isDraft:true}; log('F1.5.4','Khôi phục bản nháp vào Thêm nhanh, bản nháp rời khỏi lưu trữ',['s349','f89']); render(); };
      if(S.draft){ UI.dialog={text:'Ô nhập đang có bản nháp khác. Thay bằng bản nháp này? Bản nháp hiện tại sẽ được chuyển vào lưu trữ.',cancel:'Huỷ',ok:'Thay thế',t:'s406 s349',tn:'MSG-21',onok:()=>{archiveDraft(S.draft); S.draft=null; go()}}; log('F1.5.4','Đang có bản nháp khác → MSG-21',['s406','s349']); render(); }
      else go(); break; }
    case 'draft-del': { const dr=S.archive.find(x=>x.id===id), i=S.archive.indexOf(dr); S.archive.splice(i,1);
      snack('Đã xoá bản nháp','s350 x_draftdel',()=>{S.archive.splice(i,0,dr)},null); log('F1.5.5','Vuốt xoá bản nháp → Hoàn tác 5 giây (chưa có mã MSG)',['s350','x_draftdel']); closeRows(); render(); break; }
    case 'dlg-cancel': UI.dialog=null; render(); break;
    case 'dlg-ok': { const g=UI.dialog; UI.dialog=null; g.onok&&g.onok(); render(); break; }
  }
},true);
phone.addEventListener('input',e=>{
  const t=e.target;
  if(t.id==='addTitle'){ UI.add.title=t.value; const v=t.value.trim().length>0; const s=document.getElementById('addSave'); if(s) s.disabled=!v;
    const c=document.getElementById('addCount'); if(c){c.hidden=t.value.length<180; c.textContent=t.value.length+'/200'; c.classList.toggle('max',t.value.length>=200)}
    if(v&&UI.add.err){UI.add.err=false; document.getElementById('addMsg').innerHTML=''}
    if(!UI.add._typed&&v){UI.add._typed=true; log('F1.1.2','Gõ tiêu đề → nút Lưu bật',['f53','s123','s33','s301'])}
    if(!v) UI.add._typed=false; autosize(); }
  if(t.id==='dTitle'){ UI.detail.title=t.value; autosize(); scheduleSave(); }
  if(t.id==='dNote'){ UI.detail.note=t.value; const c=document.getElementById('noteCount'); c.textContent=t.value.length.toLocaleString('vi-VN')+'/2.000'; c.classList.toggle('max',t.value.length>=2000); scheduleSave(); }
  if(t.id==='sQ'){ UI.search.q=t.value; UI.search.kbd=true; clearTimeout(searchTimer); searchTimer=setTimeout(runSearch,300);
    const x=phone.querySelector('.sbar .x'); if(!!t.value!==!!x) { const pos=t.selectionStart; render(); const q=document.getElementById('sQ'); q.focus(); q.setSelectionRange(pos,pos); } }
  if(t.id==='labQ'){ UI.picker.q=t.value; const pos=t.selectionStart; render(); const q=document.getElementById('labQ'); q.focus(); q.setSelectionRange(pos,pos); }
});
phone.addEventListener('focusout',e=>{
  const t=e.target;
  if((t.id==='dTitle'||t.id==='dNote')&&UI.detail&&UI.detail.saving) commitDetail();
  if(t.dataset&&t.dataset.lid){ const l=lab(t.dataset.lid); if(!l) return; const v=t.value.trim();
    if(!v){ t.value=l.name; log('F1.5.1','Tên nhãn rỗng → khôi phục tên cũ',['s275']); }
    else if(v.toLowerCase()!==l.name.toLowerCase() && S.labels.some(x=>x.id!==l.id&&x.name.toLowerCase()===v.toLowerCase())){ UI.lerr=l.id; t.value=l.name; log('F1.5.1','Tên trùng → MSG-09, không lưu',['s274','s405','p179']); render(); }
    else if(v!==l.name){ l.name=v; UI.lerr=null; log('F1.5.1',`Đổi tên nhãn thành "${v}"`,['s339','s37']); render(); } }
});
phone.addEventListener('keydown',e=>{
  if(e.target.id==='addTitle'&&e.key==='Enter'){ e.preventDefault(); saveAdd(true); }
  if(e.target.dataset&&e.target.dataset.lid&&e.key==='Enter'){ e.preventDefault(); e.target.blur(); }
  if(e.target.id==='labQ'&&e.key==='Enter'){ e.preventDefault(); const c=phone.querySelector('[data-act="lab-create"]:not([disabled])'); c&&c.click(); }
  if(e.target.id==='sQ'&&e.key==='Enter'){ e.preventDefault(); UI.search.kbd=false; clearTimeout(searchTimer); runSearch(); }
  if(e.key==='Escape'){ if(UI.dialog){UI.dialog=null;render()} else if(UI.menu){UI.menu=null;render()} else if(UI.sheet) closeSheet(); else if(UI.add) closeAdd(); }
});
/* Vuốt trái */
let drag=null, swipedRecently=false;
function closeRows(){phone.querySelectorAll('.row[data-swipe]').forEach(r=>r.style.transform='')}
function closeRowsAll(){ closeRows(); phone.querySelectorAll('.row-wrap.dir-r').forEach(w=>w.classList.remove('dir-r')) }
phone.addEventListener('pointerdown',e=>{ if(trace) return; const r=e.target.closest('.row[data-swipe]'); if(!r) return; drag={r,x:e.clientX,y:e.clientY,dx:0,on:false,base:r.style.transform?-88:0,w:r.offsetWidth,right:!!r.dataset.right}; });
phone.addEventListener('pointermove',e=>{ if(!drag) return; const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(!drag.on){ if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)){drag.on=true; drag.r.classList.add('dragging'); try{drag.r.setPointerCapture(e.pointerId)}catch(_){}} else return; }
  drag.dx=Math.min(drag.right?drag.w*0.7:0,Math.max(-120,drag.base+dx)); drag.r.style.transform=`translateX(${drag.dx}px)`;
  drag.r.parentElement.classList.toggle('dir-r',drag.dx>0); });
function endDrag(){ if(!drag) return; const r=drag.r; r.classList.remove('dragging');
  if(drag.on){ swipedRecently=true; setTimeout(()=>swipedRecently=false,60); closeRows();
    if(drag.dx>drag.w*0.4){ r.parentElement.classList.remove('dir-r'); complete(r.dataset.swipe,'swipe'); }
    else if(drag.dx>0){ r.parentElement.classList.remove('dir-r'); log('F2.1.1','Vuốt phải chưa tới 40% → trả dòng về vị trí, không đổi gì',['h31','h209']); }
    else if(drag.dx<-44){ r.style.transform='translateX(-88px)'; const id=r.dataset.swipe; if(id.startsWith('t')) log('F1.2.1','Vuốt trái → lộ nút Xoá đỏ',['f66','s224','dx9']); else log('F1.5.5','Vuốt trái bản nháp → lộ nút Xoá',['s350']); }
    else r.style.transform=''; }
  drag=null; }
phone.addEventListener('pointerup',endDrag); phone.addEventListener('pointercancel',endDrag);

/* ============ Truy vết ============ */
function select(keys,name,el){
  selKeys=keys; selName=name; UI.selEl=name;
  phone.querySelectorAll('.trace-sel').forEach(x=>x.classList.remove('trace-sel')); el&&el.classList.add('trace-sel');
  panelTab='trace'; renderPanel();
}
const sw=document.getElementById('traceSwitch'), HINT0=document.getElementById('hint').textContent;
sw.addEventListener('click',()=>{ trace=!trace; sw.setAttribute('aria-pressed',trace); document.body.classList.toggle('tracing',trace);
  document.getElementById('hint').textContent=trace?'Truy nguồn: chạm vào thành phần có viền tím để xem nguồn. Tắt để bấm thử luồng.':HINT0;
  if(trace){panelTab='trace'; renderPanel()} });

/* ============ Truy nguồn: nhãn mã, thẻ nguồn, nguồn theo màn ============ */
function refBtn(k){const t=T[k]; if(!t) return ''; const lbl=t[0]==='proto'?'CHƯA CÓ':`${DOCS[t[0]].short}:${t[1]}`;
  return `<button class="ref" data-ref="${k}" title="${esc(t[2]+' · '+t[3])}">${esc(lbl)} · ${esc(t[2])}</button>`}
function srcCard(k){const t=T[k]; if(!t) return ''; const D=DOCS[t[0]]; const loc=t[0]==='proto'?D.path:`${D.path}:${t[1]}`;
  return `<div class="src"><div class="src-h"><span class="doc">${D.name}</span><span class="code">${esc(t[2])}</span>${t[0]!=='proto'?`<span class="code">dòng ${t[1]}</span>`:''}</div>
    <div class="path"><span>${esc(loc)}</span>${t[0]!=='proto'?`<button class="copy" data-copy="${esc(loc)}">Chép</button>`:''}</div><blockquote>${esc(t[3])}</blockquote></div>`}
function screenKeys(){
  if(UI.dialog) return [UI.dialog.t.split(' '),UI.dialog.tn];
  if(UI.sheet==='due') return [['s316','s320','s321','s322','s323','s324'],'SCR-04 Chọn hạn'];
  if(UI.sheet==='labels') return [['s326','s330','s331','s332','f78','f79','f80'],'SCR-05 Chọn nhãn'];
  if(UI.sheet==='filter') return [['k238','k242','k243','k244','k245','k246','k37','f130','f131','f132','dl11','dl12'],'SCR-08 Bộ lọc & sắp xếp'];
  if(UI.page==='detail') return [['s303','s307','h108','h196','s308','s309','s310','s311','s312','s313','s314','f84'],'SCR-03 Chi tiết việc'];
  if(UI.page==='search') return [['k248','k252','k253','k254','k255','k256','k257','k38','k39','k72','f145','f146','f147','f148','f149','dk9','dk10','dk11','dk12'],'SCR-09 Tìm kiếm'];
  if(UI.page==='labelmgr') return [['s334','s338','s339','s340','s341','s342','f88'],'SCR-06 Quản lý nhãn'];
  if(UI.page==='drafts') return [['s344','s348','s349','s350','s351','f89'],'SCR-10 Bản nháp lưu trữ'];
  if(UI.page==='settings') return [['x_settings','s286','s287'],'Cài đặt'];
  if(UI.add) return [['s291','s295','s296','s297','s298','s299','s300','s301','dt9','f52'],'SCR-02 Thêm nhanh'];
  if(S.tab==='done') return [['h213','h217','h218','h219','h220','h35','h36','f110','f111','f119','dd9','dd10','dd11'],'SCR-07 Đã xong'];
  return [['k226','k230','k231','k232','k234','k235','k236','k31','k33','k34','k35','k40','h206','h209','h210'],'SCR-01 Danh sách việc'];
}
/* ============ Trạng thái mẫu (dùng chung cho artifact và screens/) ============ */
function reset(){ finalizeSnack(); Object.keys(CT).forEach(k=>{clearTimeout(CT[k]);delete CT[k]}); UI=freshUI(); }
function doneAll(pred){ S.tasks.forEach(t=>{ if(t.status==='OPEN'&&pred(t)){ t.status='DONE'; t.doneDay=TODAY; t.doneTime='08:'+String(10+(+t.id.slice(1)||0)).padStart(2,'0'); t.late=isLate(t); } }) }
function addOverdue(n){ const names=['Gọi lại cho bên giao hàng','Gửi biên bản họp tuần trước','Thanh toán hoá đơn điện','Đọc tài liệu onboarding','Cập nhật bảng chấm công','Trả sách thư viện','Hỏi lại lịch phỏng vấn','Sao lưu ảnh điện thoại'];
  for(let i=0;i<n;i++) S.tasks.push({id:'o'+(++seq),title:n>20?`Việc tồn đọng số ${i+1}`:names[i%names.length],note:'',due:addDays(TODAY,-1-(i%9)),time:null,prio:i%4,labels:[],status:'OPEN',created:'20/11 09:00',updated:'20/11 09:00',ord:seq}); }
const PRESET={
   /* TN01 */
   'add':()=>openAdd(), 'add-filled':()=>{openAdd(); UI.add.title='Chuẩn bị slide họp thứ Hai'; render();}, 'due':()=>{openAdd(); openDue('add');},
   'prio':()=>{openAdd(); UI.menu={kind:'prio',ctx:'add',cur:UI.add.prio}; render();}, 'labels':()=>{openAdd(); UI.add.title='Gửi bản nháp hợp đồng'; openLabels('add');},
   'expand':()=>{openAdd(); UI.add.title='Lên kế hoạch tuần'; render();},
   'swipe':()=>{ render(); const r=phone.querySelector('.row[data-swipe]'); if(r){ r.style.transform='translateX(-88px)'; log('F1.2.1','Vuốt trái → lộ nút Xoá đỏ (giả lập)',['f66','s224']); } },
   'detail':()=>{ openDetail('t2'); log('F1.4.1','Chạm việc → mở Chi tiết',['s176','s283']); }, 'settings':()=>{UI.page='settings'; render();},
   'labelmgr':()=>{UI.page='labelmgr'; render();}, 'drafts':()=>{ if(!S.draft) S.draft={title:'Mua vé xe về quê',due:null,time:null,prio:0,labels:[],note:'',saved:stamp()}; UI.page='drafts'; render(); },
   /* TN02 */
   'list':()=>render(),
   'dang-hoan-thanh':()=>{ render(); complete('t4','circle'); clearTimeout(CT.t4); CT.t4=setTimeout(()=>finishComplete('t4','circle'),4000); log(null,'Giả lập: giữ trạng thái DANG_HOAN_THANH 4 giây để xem; chạm lại ô tròn để huỷ',['h57']); },
   'cho-hoan-tac':()=>{ render(); complete('t3','circle'); },
   'viec-cuoi':()=>{ doneAll(t=>inTab(t,'today')&&t.id!=='t4'); render(); setTimeout(()=>complete('t4','circle'),500); },
   'chi-tiet-xong':()=>{ openDetail('t2'); const t=S.tasks.find(x=>x.id==='t2'); t.status='DONE'; t.doneDay=TODAY; t.doneTime=clock(); t.late=false; render(); log('F2.1.6','Tích ở Chi tiết → "Đã hoàn thành lúc {giờ}" (giả lập)',['h108','q126']); },
   'da-xong':()=>{ S.tab='done'; render(); log('F2.2.1','Mở tab Đã xong',['f110','h143','h35']); },
   'da-xong-trong':()=>{ S.tasks=S.tasks.filter(t=>t.status!=='DONE'); S.tab='done'; render(); log('F2.2.6','Chưa có việc nào xong → MSG-14; mục menu "Xoá tất cả" disabled',['h151','h257','h188']); },
   'xoa-tat-ca':()=>{ S.tab='done'; render(); clearDone(); },
   /* TN03 */
   'co-du-lieu':()=>{ render(); log('UC-08.1','Mở app → Hôm nay',['k104','k105']); },
   'sap-toi':()=>{ S.tab='upcoming'; render(); },
   'tat-ca':()=>{ S.tab='all'; render(); },
   'qua-han-thu-gon':()=>{ addOverdue(6); render(); log('UC-08.3','Nhóm Quá hạn có 7 việc (> 5) → thu gọn mặc định, tiêu đề vẫn hiện số việc',['k32','r188']); },
   'dang-tai':()=>loadList(false),
   'loi-tai':()=>loadList(true),
   'trong-lan-dau':()=>{ S.tasks=[]; S.everHad=false; render(); log('UC-08.5','Chưa từng có việc → MSG-15',['k64','k113']); },
   'trong-da-xong':()=>{ doneAll(t=>inTab(t,'today')); render(); log('UC-08.6','Hết việc Hôm nay → MSG-16 (đổi tab để xem MSG-17, MSG-18)',['k65','k114','k296']); },
   'trong-sap-toi':()=>{ doneAll(t=>inTab(t,'upcoming')); S.tab='upcoming'; render(); log('UC-08.6','Hết việc Sắp tới → MSG-17',['k65','k297']); },
   'trong-tat-ca':()=>{ doneAll(()=>true); S.tab='all'; render(); log('UC-08.6','Hết việc Tất cả → MSG-18',['k65','k298']); },
   'loc-chua-chon':()=>{ S.tab='all'; render(); openFilter(false); },
   'loc-da-chon':()=>{ S.tab='all'; render(); openFilter(false); UI.fpick.labels=['l4','l5']; UI.fpick.prios=[2]; render(); log('F3.1.2','Đã chọn nhãn Khách A, Khách B + ưu tiên Trung bình → "Xem n việc"',['f131','k155','k37']); },
   'xem-0':()=>{ render(); openFilter(false); UI.fpick.labels=['l5']; render(); log('F3.1.2','Hôm nay không có việc nào của Khách B → "Xem 0 việc", vẫn bấm được',['k246']); },
   'chua-co-nhan':()=>{ S.labels=[]; S.tasks.forEach(t=>t.labels=[]); render(); openFilter(false); log('F3.1.1','Chưa có nhãn → mục Nhãn hiện "Chưa có nhãn"',['k242','k167']); },
   'dang-loc':()=>{ S.tab='all'; S.pref.all.labels=['l4','l5']; render(); log('F3.1.3','Tất cả đang lọc Khách A, Khách B → hàng chip ghi tên, ✕, Xoá lọc',['f132','k231','dl10']); },
   'loc-khong-co':()=>{ S.pref.today.labels=['l5']; render(); log('F3.1.4','Hôm nay lọc Khách B → không việc nào khớp, MSG-19',['f133','k68','k299']); },
   'sap-xep':()=>{ S.tab='all'; render(); openFilter(true); },
   'theo-uu-tien':()=>{ S.tab='all'; S.pref.all.sort='prio'; render(); log('F3.2.2','Tất cả sắp Theo ưu tiên → bỏ nhóm Có hạn / Không có hạn, giữ Quá hạn',['k36','ds14','x_sortgroup']); },
   'chua-nhap':()=>openSearch(),
   'co-ket-qua':()=>{ openSearch(); Object.assign(UI.search,{q:'khach',kbd:false}); runSearch(); },
   'loc-kem':()=>{ openSearch(); Object.assign(UI.search,{q:'khach',kbd:false,status:'open'}); runSearch(); log('F3.3.3','Lọc kèm Trạng thái: Chưa xong',['f147','k254']); },
   'ghi-chu':()=>{ openSearch(); Object.assign(UI.search,{q:'lms',kbd:false}); runSearch(); log('F3.3.2','Khớp ở ghi chú, không khớp tiêu đề → dòng phụ hiện đoạn ghi chú',['k210']); },
   'khong-co-ket-qua':()=>{ openSearch(); Object.assign(UI.search,{q:'xin visa',kbd:false}); runSearch(); }
  };

/* ============ Panel cho file màn riêng (screens/*.html) ============
   Nguồn của phần cuối assets/app.js. Sửa ở đây rồi chạy: python3 scripts/build-prototype.py */
const ptabs=document.getElementById('ptabs'), pbody=document.getElementById('pbody');
const SC=window.SCREEN||{id:'',title:'',states:{}};
const STATE_KEYS=Object.keys(SC.states);
const FLOWFILE={1:'tn01-quan-ly-task.html',2:'tn02-hoan-thanh-mo-lai.html',3:'tn03-xem-loc-tim-kiem.html'}[SC.tn||1];
let curState=new URLSearchParams(location.search).get('state');
panelTab='states';
function renderPanel(){
  const tabs=[['states',`Trạng thái <span class="cnt">${STATE_KEYS.length}</span>`],['trace','Truy nguồn'],['log',`Nhật ký <span class="cnt">${logs.length}</span>`]];
  ptabs.innerHTML=tabs.map(([k,n])=>`<button role="tab" aria-selected="${panelTab===k}" data-ptab="${k}">${n}</button>`).join('');
  let h='';
  if(panelTab==='states'){
    const tn=SC.tn||1;
    const sims=tn===1?`<button data-sim="full" aria-pressed="${S?S.storageFull:false}">Bộ nhớ đầy (MSG-07)</button>
        <button data-sim="12h">+12 giờ cho bản nháp (BR-28)</button>
        <button data-sim="bg">App xuống nền (BR-09)</button>`
      :tn===2?`<button data-sim="full" aria-pressed="${S?S.storageFull:false}">Bộ nhớ đầy (MSG-07)</button>
        <button data-sim="kill">Tắt app khi đang chờ hoàn tác</button>`
      :`<button data-sim="many">+100 việc quá hạn (BR-29, 99+)</button>
        <button data-sim="nolabel">Xoá hết nhãn</button>`;
    h=`<h3>Trạng thái của ${esc(SC.id.toUpperCase())}</h3><p class="sub">Mỗi trạng thái lấy từ <code>planning/01-danh-sach-man.md</code> và mở bằng <code>?state=</code>. Máy vẫn bấm được như thật: thao tác tiếp sẽ đi sang màn khác trong cùng luồng.</p>
      <ol class="steps">${STATE_KEYS.map((k,i)=>{const s=SC.states[k];return `<li class="step ${k===curState?'now':''}"><span class="num">${i+1}</span><span class="tx"><span class="lbl">${esc(s.label)}</span>${s.why?`<span class="why">${esc(s.why)}</span>`:''}</span><a class="try" href="?state=${k}" ${k===curState?'aria-current="page"':''}>${k===curState?'Đang xem':'Xem'}</a><span class="refs">${(s.refs||[]).map(refBtn).join('')}</span></li>`}).join('')}</ol>
      ${SC.flow?`<p class="sub" style="margin-top:14px">Xem cả luồng liền mạch, có tab Đối chiếu: <a href="../${FLOWFILE}#${SC.id}">${FLOWFILE}#${SC.id}</a></p>`:''}
      <div class="sim"><h4>Giả lập tình huống</h4><div class="btns">${sims}
        <button data-sim="reset">Đặt lại trạng thái</button></div></div>`;
  }
  if(panelTab==='trace'){
    const [k,n]=selKeys?[selKeys,selName]:screenKeys();
    h=`<div class="sel-h"><span class="tag">${selKeys?'Thành phần đã chọn':'Màn đang mở'}</span></div><h3>${esc(n)}</h3>
      <p class="sub">${k.length} nguồn. Đường dẫn tính từ thư mục gốc <code>Dayflow/</code>; bấm "Chép" để dán vào editor.</p>
      ${selKeys?`<button class="try" data-clearsel="1">Xem nguồn của cả màn</button>`:''}
      ${k.map(srcCard).join('')}
      <div class="howto"><span><b>Cách truy ngược:</b> bật "Truy nguồn" ở đầu trang, chạm vào bất kỳ thành phần có viền tím trên máy.</span>
      <span>Nguồn "Chưa có trong tài liệu" là chỗ prototype phải tự đặt, cần chốt.</span></div>`;
  }
  if(panelTab==='log'){
    h=`<h3>Nhật ký luồng</h3><p class="sub">Mỗi thao tác trên máy được ghi lại cùng bước flow và dòng tài liệu quy định thao tác đó.</p>`+
      (logs.length?`<ul class="log">${logs.map(l=>`<li><div class="lh"><time>${l.time}</time>${l.step?`<span class="st">${l.step}</span>`:'<span class="st off">ngoài flow</span>'}<span>${esc(l.text)}</span></div><div class="refs">${l.refs.map(refBtn).join('')}</div></li>`).join('')}</ul>`:`<p class="sub">Chưa có thao tác.</p>`);
  }
  pbody.innerHTML=h;
}
ptabs.addEventListener('click',e=>{const b=e.target.closest('[data-ptab]'); if(b){panelTab=b.dataset.ptab; renderPanel()}});
pbody.addEventListener('click',e=>{
  const r=e.target.closest('[data-ref]'); if(r){ selKeys=[r.dataset.ref]; selName=T[r.dataset.ref][2]+' · '+DOCS[T[r.dataset.ref][0]].name; UI.selEl=null; panelTab='trace'; renderPanel(); return; }
  const c=e.target.closest('[data-copy]'); if(c){ const txt=c.dataset.copy; const fail=()=>{c.textContent='Chọn để chép'; const rg=document.createRange(); rg.selectNodeContents(c.previousElementSibling); const s=getSelection(); s.removeAllRanges(); s.addRange(rg)};
    try{ navigator.clipboard.writeText(txt).then(()=>{c.textContent='Đã chép'},fail) }catch(_){ fail() } return; }
  if(e.target.closest('[data-clearsel]')){ selKeys=null; UI.selEl=null; phone.querySelectorAll('.trace-sel').forEach(x=>x.classList.remove('trace-sel')); renderPanel(); return; }
  const s=e.target.closest('[data-sim]'); if(s){ sim(s.dataset.sim); }
});
function sim(k){
  if(k==='full'){ S.storageFull=!S.storageFull; log(null,`Giả lập bộ nhớ đầy: ${S.storageFull?'bật':'tắt'}`,['s146','s195','s403','h116']); }
  if(k==='12h'){ if(S.draft){ archiveDraft(S.draft); S.draft=null; log('F1.1.5','Quá 12 giờ → bản nháp chuyển vào Bản nháp lưu trữ',['s85','s38']); } else log(null,'Không có bản nháp đang chờ để chuyển',['s38']); }
  if(k==='bg'){ if(UI.snack&&UI.snack.commit){ clearTimeout(snackTimer); UI.snack.commit(); UI.snack=null; log('F1.2.2','App xuống nền trong 5 giây → xoá vĩnh viễn ngay',['s236','s42']); } else log(null,'App xuống nền: không có việc nào đang chờ xoá',['s42']); }
  if(k==='kill'){ const sn=UI.snack; if(sn&&sn.kind==='complete'){ clearTimeout(snackTimer); UI.snack=null; log('F2.1.3','Tắt app khi đang chờ hoàn tác → việc đã lưu DA_XONG từ giây thứ 1, không mất',['h267','h98']); } else log(null,'Tắt app: không có việc nào đang chờ hoàn tác',['h267']); }
  if(k==='many'){ addOverdue(100); log('UC-08.3','Thêm 100 việc quá hạn → nhóm thu gọn, badge "99+"',['k32','k40','r188']); }
  if(k==='nolabel'){ S.labels=[]; S.tasks.forEach(t=>t.labels=[]); ['today','upcoming','all'].forEach(x=>S.pref[x].labels=[]); log(null,'Xoá hết nhãn',['k167']); }
  if(k==='reset'){ applyState(curState); return; }
  render(); renderPanel();
}
function applyState(k){
  reset(); S=seed(); logs=[]; hitSteps.clear(); nowStep=null; selKeys=null; UI.selEl=null;
  const st=SC.states[k]; st.run&&st.run(); render(); st.after&&st.after(); renderPanel();
}
async function boot(){
  try{
    const [tasks,labels,drafts]=await Promise.all(['tasks','labels','drafts'].map(n=>fetch('../data/'+n+'.json').then(r=>{ if(!r.ok) throw new Error(n); return r.json(); })));
    DATA={tasks,labels,drafts};
  }catch(e){
    phone.innerHTML=`<div class="status"><span>10:30</span><span class="island"></span><span>5G</span></div><div class="boot-err"><div>Không đọc được <code>data/*.json</code>.<br>Mở terminal ở thư mục gốc <code>Dayflow/</code>, chạy<br><code>python3 -m http.server</code><br>rồi mở <code>http://localhost:8000/prototype/</code>.</div></div>`;
    pbody.innerHTML='<p class="sub">Màn cần đọc dữ liệu mẫu qua server tĩnh.</p>'; return;
  }
  if(!SC.states[curState]) curState=STATE_KEYS[0];
  applyState(curState);
  setInterval(()=>{const s=phone.querySelector('.status span'); if(s) s.textContent=clock()},15000);
}
boot();
