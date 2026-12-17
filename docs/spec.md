# Đặc tả và trường hợp biên

## Các quyết định khi đề chưa nói rõ
| Vấn đề | Quyết định | Lý do |
|---|---|---|
| "Mỗi ngày tối đa 4 đơn" tính theo ngày nào? | Theo **ngày nhận chuồng** (`check_in_date`), không trải theo số đêm. | Dữ liệu mẫu: ngày 26/12 đã có 4 đơn SMALL, trong khi Milo (25/12, 2 đêm) cũng ở đêm 26. Nếu tính theo đêm thì dữ liệu mẫu đã vượt sức chứa. `sample-agent.diff` cũng đếm theo ngày nhận. |
| `status` rỗng / viết thường | Rỗng = không lọc; `booked` = 400. | Đề chỉ liệt kê 3 giá trị viết hoa. |
| Mã ưu đãi | Cắt khoảng trắng; rỗng = không dùng; so khớp đúng chữ `PAW10`. | `paw10` coi là mã không hợp lệ. |
| Đơn mẫu #5 đã COMPLETED | `discount = 0`, `final_amount = 500000`. | Để báo cáo ngày 15/12 nhất quán. |
| Làm tròn phần trăm | Half-up trên số nguyên. | Tránh sai số số thực. |

## API
| Method | Đường dẫn | Thành công | Lỗi |
|---|---|---|---|
| GET | `/api/stays?petName=&status=` | 200, tăng dần theo id | 400 |
| POST | `/api/stays` `{petName, ownerName, kennelType, checkInDate, nights}` | 201 | 400, 409 |
| POST | `/api/stays/{id}/cancel` | 200 | 404, 409 |
| POST | `/api/stays/{id}/reschedule` `{newCheckInDate}` | 200 `{stay, fee, history}` | 400, 404, 409 |
| GET | `/api/stays/{id}/history` | 200 | 404 |
| POST | `/api/stays/{id}/complete` `{loyaltyCode?}` | 200 | 400, 404, 409 |
| GET | `/api/reports/daily?date=` | 200 | 400 |

## Trường hợp biên
- Ngày: đúng mẫu `YYYY-MM-DD` và có thật (`2026-02-31` = 400). Nhận chuồng đúng TODAY được phép.
- `nights`: số nguyên JSON 1–30. `0`, `31`, `2.5`, `"2"` = 400.
- Tên: cắt khoảng trắng, không rỗng, tối đa 100 ký tự. Body không phải JSON = 400.
- Đổi lịch, thứ tự kiểm tra: định dạng ngày (400) → tồn tại (404) → BOOKED (409) → đơn quá ngày nhận (409) → ngày mới trùng/quá khứ (400) → đã đổi 2 lần (409) → đầy chỗ (409).
- Số ngày báo trước = ngày nhận **cũ** − TODAY: `>=3` → 0; `1–2` → 15%; `0` → 30%; `<0` → 409. Phí tính trên `totalPrice`, cộng dồn vào `totalFee`.
- Hoàn tất: kiểm tra trạng thái trước, mã sau. `discount = min(10% totalPrice, 100000)` khi `nights >= 2`.
- Đồng thời: nhiều request cùng tranh chỗ cuối không được vượt 4.

## Không làm
Đăng nhập/phân quyền, sửa thông tin đơn ngoài ngày nhận, xoá đơn, phân trang, thanh toán thật, triển khai production.
