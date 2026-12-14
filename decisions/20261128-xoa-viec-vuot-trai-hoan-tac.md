# Xoá việc: vuốt trái, không hỏi, Hoàn tác 5 giây

## Bối cảnh

Cả 3 app tham chiếu (Numo, Fabric, Saturn) đều thiếu Hoàn tác khi xoá; Saturn hỏi xác nhận mỗi lần. Report xếp "xoá không hoàn tác" vào mức nặng. Nguồn: [huong-di TN01](../../de01-quan-ly-cong-viec-ca-nhan-research/research-flow/TN01-quan-ly-task/huong-di.md).

## Quyết định

- Vuốt trái lộ nút Xoá đỏ, bấm mới xoá (2 nhịp, tránh vuốt lỡ tay).
- Không hỏi xác nhận khi xoá 1 việc; snackbar MSG-08 có Hoàn tác 5 giây (BR-09).
- Chỉ hỏi xác nhận khi xoá nhãn (MSG-06).

## Hệ quả

- Cần thao tác thay thế cho vuốt (menu ⋯ ở SCR-03) để đáp ứng accessibility.
- Theo dõi tỉ lệ hoàn tác xoá; > 10% là dấu hiệu vuốt nhầm.
