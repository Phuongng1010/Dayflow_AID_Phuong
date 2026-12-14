#!/usr/bin/env bash
# Dayflow · Chạy hết bộ kiểm tra. Chạy từ đâu cũng được: bash scripts/chay-kiem-tra.sh
# 1. node --check mọi file JS (design-system, handoff, platform, scripts)
# 2. scripts/check-tang.mjs   (luật một chiều giữa các tầng)
# 3. scripts/check-token.mjs  (không đọc Primitive, token có khai báo)
# 4. scripts/dung-o-dau.mjs   (sinh lại design-system/_generated/dung-o-dau.md)
# 5. scripts/test/*.js        (test app, Inspect, luồng, đường dẫn, component)
# In tổng kết. Exit khác 0 nếu có bước lỗi.
set -u
cd "$(dirname "$0")/.." || exit 2
command -v node >/dev/null || { echo "Cần Node (không cần cài gói)."; exit 2; }

KQ=()
LOI=0
buoc() { # buoc "tên" lệnh...
  local ten="$1"; shift
  local out; out="$("$@" 2>&1)"; local rc=$?
  local tom; tom="$(printf '%s\n' "$out" | grep -E '^(KẾT QUẢ|dung-o-dau)' | tail -1)"
  if [ $rc -eq 0 ]; then KQ+=("ĐẠT  $ten · ${tom:-xong}")
  else LOI=$((LOI + 1)); KQ+=("LỖI  $ten · ${tom:-exit $rc}"); printf '\n── %s ──\n%s\n' "$ten" "$out"; fi
}

# 1. Cú pháp JS
DEM=0; HONG=()
while IFS= read -r f; do
  DEM=$((DEM + 1))
  node --check "$f" >/dev/null 2>&1 || HONG+=("$f")
done < <(find design-system handoff platform scripts -type f \( -name '*.js' -o -name '*.mjs' \) -not -path '*/_archive/*' -not -path '*/_generated/*' | sort)
if [ ${#HONG[@]} -eq 0 ]; then KQ+=("ĐẠT  node --check · $DEM file JS")
else LOI=$((LOI + 1)); KQ+=("LỖI  node --check · ${#HONG[@]}/$DEM file hỏng: ${HONG[*]}"); for f in "${HONG[@]}"; do node --check "$f"; done; fi

# 2–4. Kiểm tầng, token, manifest
buoc "check-tang" node scripts/check-tang.mjs
buoc "check-token" node scripts/check-token.mjs
buoc "dung-o-dau" node scripts/dung-o-dau.mjs

# 5. Test
for t in scripts/test/*.js; do buoc "$(basename "$t" .js)" node "$t"; done

# Cảnh báo (không lỗi) của 2 bộ kiểm
CB="$( { node scripts/check-tang.mjs; node scripts/check-token.mjs; } 2>/dev/null | grep -c 'CẢNH BÁO' )"

echo
echo "══ Tổng kết kiểm tra Dayflow ══"
printf '%s\n' "${KQ[@]}"
echo "Cảnh báo: $CB (xem: node scripts/check-tang.mjs, node scripts/check-token.mjs)"
if [ $LOI -eq 0 ]; then echo "KẾT QUẢ: tất cả đạt"; else echo "KẾT QUẢ: $LOI bước lỗi"; fi
exit $LOI
