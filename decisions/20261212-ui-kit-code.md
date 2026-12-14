Bị thay bởi (phần "Figma đổi thì sửa theo", tên giữ như Figma): [20261213-bo-figma-code-la-nguon.md](20261213-bo-figma-code-la-nguon.md)

Bị thay bởi: [20261212-ui-kit-vao-design.md](20261212-ui-kit-vao-design.md) (chỉ phần vị trí thư mục)

# UI kit bằng code đặt ở `ui-kit/`, theo đúng tên Figma

## Bối cảnh

Token, component base (DS) và Snowflake đã có trong Figma. Prototype cần bản code dùng lại được. `prototype/assets/` là file sinh ra, không sửa tay, nên không đặt UI kit ở đó.

## Quyết định

- Thư mục gốc mới `ui-kit/`: `tokens/`, `icons/`, `ds/`, `snowflake/`, cộng trang trưng bày `index.html`.
- Chia DS và Snowflake giống Figma ([20261212-chia-component-ds-snowflake.md](20261212-chia-component-ds-snowflake.md)). Screen và Keyboard nằm ở Snowflake ([20261212-template-screen-o-snowflake.md](20261212-template-screen-o-snowflake.md)).
- Tên giữ như Figma: token `--color-…`, class `.df-<tên>`, variant → `data-<prop>`, hàm `DF.<Tên>({ prop })`.
- HTML/CSS/JS thuần, không thư viện, không bước build.

## Hệ quả

- Figma đổi thì sửa `ui-kit/` theo, giữ tên để đối chiếu.
- Prototype muốn dùng UI kit thì nạp file từ `ui-kit/`, không chép sang `prototype/assets/`.
- Icon vẽ lại bằng nét Lucide, có thể lệch nhẹ so với file SVG đã outline trong Figma.
