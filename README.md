# Dayflow · Đề 1 Quản lý công việc cá nhân

> **Mã:** DE01 · **Độ khó:** 1/8 · **Vai trò:** 1 (người dùng) · **Nền tảng:** App iOS / Android

App giúp một người ghi lại và hoàn thành việc cần làm hằng ngày. Dữ liệu lưu trên máy, không cần tài khoản, dùng offline.

**Xem handoff:** https://phuongng1010.github.io/Dayflow_AID_Phuong/ (công khai, GitHub Pages; app chạy thật, luồng, Inspect). Trong Clearer còn có [artifact Dayflow · Handoff](https://claude.ai/artifact/9r9WEkFM7L95EkeQHKX9Nu). Chạy tại máy: mở `index.html`.

## Tính năng

| Mã | Tính năng | PRD | SRS |
| --- | --- | --- | --- |
| TN01 | Quản lý task: tạo nhanh, hạn, ưu tiên, nhãn, sửa, xoá có hoàn tác, quản lý nhãn | [PRD](doc/po/prd/01-tn01-quan-ly-task.md) | [SRS](doc/ba/srs/01-tn01-quan-ly-task.md) |
| TN02 | Hoàn thành & mở lại: đánh dấu xong, hoàn tác, tab Đã xong, mở lại, dọn | [PRD](doc/po/prd/02-tn02-hoan-thanh-mo-lai.md) | [SRS](doc/ba/srs/02-tn02-hoan-thanh-mo-lai.md) |
| TN03 | Xem, lọc & tìm kiếm: Hôm nay, Sắp tới, Tất cả, lọc, sắp xếp, tìm | [PRD](doc/po/prd/03-tn03-xem-loc-tim-kiem.md) | [SRS](doc/ba/srs/03-tn03-xem-loc-tim-kiem.md) |

Thứ tự làm: TN01 → TN02 → TN03, vì TN02 và TN03 dùng dữ liệu và màn của TN01.

## Cấu trúc

```text
Dayflow/
├── CLAUDE.md            bản đồ cho AI
├── README.md            giới thiệu cho người đọc (file này)
├── context/             product-brief · glossary · persona
├── doc/
│   ├── po/prd/          PRD theo tính năng (PO viết)
│   └── ba/srs/          SRS theo tính năng (BA viết)
├── design/
│   ├── flow.md          flow đã chốt sau research
│   └── concept-ui/      visual direction + design tokens
├── design-system/       design system bằng code, sắp theo tầng
│   ├── tokens/          token (biến CSS)
│   ├── base/            Base ds-: icon, component dùng chung
│   └── snowflake/       components/ (Snowflake sf-, riêng Dayflow) · templates/ (tpl-, đợt 2)
├── handoff/             nội dung handoff: app chạy thật (app/) · luồng, nguồn, đối chiếu (flows/)
├── platform/            trang trưng bày: 6 tab · Inspect · artifact Dayflow · Handoff (mở index.html)
├── planning/            danh sách màn cần vẽ, tiến độ
├── decisions/           sổ quyết định (ADR)
├── sources/             file thô, chỉ đọc
├── .claude/             settings · rules · skills
├── scripts/             bộ kiểm tra: bash scripts/chay-kiem-tra.sh
└── _archive/            bản cũ (prototype), không đọc
```

## Đọc từ đâu

1. [context/product-brief.md](context/product-brief.md) để nắm sản phẩm trong 2 phút.
2. PRD (vì sao, cho ai, đo bằng gì) rồi SRS (quy tắc, trạng thái, màn, thông báo) của từng tính năng.
3. [design/flow.md](design/flow.md) để xem flow đã chốt và lý do.
4. [planning/00-INDEX.md](planning/00-INDEX.md) để xem đang làm tới đâu.

## Nguồn

- Đề bài gốc: `../AID tài liệu/de01-quan-ly-cong-viec-ca-nhan-main/` (bản copy vào `doc/` ngày 28/11/2026).
- Research flow (Mobbin, iOS): `../de01-quan-ly-cong-viec-ca-nhan-research/`.
