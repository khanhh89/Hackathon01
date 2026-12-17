# Quy ước dự án cho coding agent – pawcare-clinic

Mỗi quy ước dưới đây đều kèm cách kiểm tra. Đọc `docs/spec.md` và `docs/plan.md` trước khi sửa mã.

## Phạm vi
| # | Quy ước | Cách kiểm tra |
|---|---|---|
| 1 | Không mở, in, sửa hay commit `.env`. Cấu hình lấy từ biến môi trường. | `git ls-files \| grep -E '(^\|/)\.env$'` không có kết quả |
| 2 | Không sửa `sample-agent.diff`. | `git diff <commit-gốc> -- sample-agent.diff` rỗng |
| 3 | Không đổi mốc mặc định `PAWCARE_TODAY=2026-12-20`, cổng 8080/5173. | `curl :8080/api/health` |
| 4 | Không thêm dependency mới nếu spec không yêu cầu. | `git diff <commit-gốc> -- '**/build.gradle' '**/package.json'` rỗng |

## Backend
| # | Quy ước | Cách kiểm tra |
|---|---|---|
| 5 | Phân tầng `controller -> service -> repository`; controller không chứa luật nghiệp vụ. | Controller không import repository |
| 6 | Mọi lỗi trả `{"error": "..."}` với mã 400/404/409. | `scripts/verify.sh` |
| 7 | Ngày hiện tại lấy từ `pawcare.today`, không gọi `LocalDate.now()`. | `grep -rn "LocalDate.now" pawcare-clinic/backend/src` rỗng |
| 8 | Tiền là số nguyên VND, không dùng `float`/`double`. | `grep -rnE "\b(double\|float)\b" pawcare-clinic/backend/src/main` rỗng |
| 9 | Kiểm tra sức chứa luôn theo cả ngày, loại chuồng và trạng thái BOOKED, trong transaction có khoá. | Ca SMALL đầy / LARGE trống; ca 6 request song song |
| 10 | Không xoá dòng trong `stays`. | `grep -rn "delete" pawcare-clinic/backend/src/main` rỗng |

## Frontend
| # | Quy ước | Cách kiểm tra |
|---|---|---|
| 11 | Gọi API qua `/api` (proxy Vite), gom trong `src/api.js`. | `grep -rn "fetch(" pawcare-clinic/frontend/src` chỉ thấy `api.js` |
| 12 | Lỗi từ server hiển thị nguyên thông báo `error`. | Thử đặt ngày đã đầy trên UI |

## Làm việc
- Tên tệp, lớp, biến, hàm, cột bằng tiếng Anh.
- Sau mỗi bước trong `docs/plan.md`: chạy thật, xem `git diff --stat`, rồi mới commit.
- Không ghi vào `submission.md` kết quả chưa thực sự chạy.
