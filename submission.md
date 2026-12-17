# PHIẾU NỘP BÀI – HACKATHON 01 (150 PHÚT)

- **Mã đề:** 01
- **Họ và tên:*Đào Xuân Khánh*
- **Lớp:** HN-K24-CNTT4
- **Hệ điều hành:** (Windows / macOS)
- **Phiên bản Java, Gradle, Node:**

---

## 1. Tóm tắt quy trình AI-Driven & Tài liệu trong repository
Liệt kê đường dẫn các tệp quy ước, phân tích/đặc tả và kế hoạch bạn đã tạo trong repository:

```text
AGENTS.md          quy ước dự án (kèm cách kiểm tra)
docs/spec.md       yêu cầu, quyết định, trường hợp biên, phạm vi không làm
docs/plan.md       kế hoạch và tình trạng kiểm chứng
scripts/verify.mjs kiểm tra đầu-cuối Vấn đề 1-3
Công cụ AI đã soạn mã và tài liệu: Claude.
```

---

## 2. Bằng chứng chạy thật – Vấn đề 1 (Quản lý đơn cốt lõi: Danh sách, Lọc, Tạo đơn, Huỷ đơn)
Dán đầu vào và kết quả chạy thực tế (cả ca thành công lẫn ca lỗi biên như tìm `" milo "`, trạng thái sai, đầy 4 chuồng, huỷ đơn đã huỷ):

```text
CHƯA CHẠY trên backend thật.
Nạp lại database/init.sql, chạy backend, chạy `node scripts/verify.mjs`,
rồi dán phần "VẤN ĐỀ 1" trong docs/evidence.txt vào đây.
```

---

## 3. Bằng chứng chạy thật – Vấn đề 2 (Đổi ngày nhận chuồng & Lịch sử đổi lịch)
Dán đầu vào và kết quả chạy thực tế (phí 0%, phí 15%, phí 30%, chặn lần 3, chặn đầy 4 chỗ cùng loại, lịch sử đổi):

```text
CHƯA CHẠY trên backend thật.
Nạp lại database/init.sql, chạy backend, chạy `node scripts/verify.mjs`,
rồi dán phần "VẤN ĐỀ 2" trong docs/evidence.txt vào đây.
```

---

## 4. Bằng chứng chạy thật – Vấn đề 3 (Hoàn tất đơn với PAW10 & Báo cáo theo ngày)
Dán đầu vào và kết quả chạy thực tế (hoàn tất đơn #2 có PAW10, từ chối mã sai/đơn 1 đêm, báo cáo ngày 2026-12-29 & 2026-12-26):

```text
CHƯA CHẠY trên backend thật.
Nạp lại database/init.sql, chạy backend, chạy `node scripts/verify.mjs`,
rồi dán phần "VẤN ĐỀ 3" trong docs/evidence.txt vào đây.
```

---

## 5. Phản biện mã agent – Vấn đề 4 (`sample-agent.diff`)

| STT | Vị trí / Đoạn mã lỗi | Hậu quả khi chạy thực tế | Cách sửa đúng |
|---|---|---|---|
| 1 | `cancelStay()`: xoá mất `if (stay.getStatus() != StayStatus.BOOKED) throw ... CONFLICT` | Đơn COMPLETED (đã thu tiền) bị chuyển thành CANCELLED, biến khỏi báo cáo doanh thu; đơn đã huỷ vẫn "huỷ thành công" thay vì 409. | Khôi phục kiểm tra trạng thái trước `setStatus`; chỉ BOOKED được huỷ, còn lại trả 409. |
| 2 | `rescheduleStay()`: `countByCheckInDateAndStatus(newDate, BOOKED)` không lọc loại chuồng | SMALL và LARGE bị đếm chung: 4 đơn SMALL ngày 26/12 khiến đơn LARGE bị từ chối 409 dù chuồng LARGE còn trống. | `countByCheckInDateAndKennelTypeAndStatus(newDate, stay.getKennelType(), BOOKED)`, trong transaction có khoá theo loại chuồng. |
| 3 | `daysBefore = ChronoUnit.DAYS.between(stay.getCheckInDate(), newDate)` | Phí tính theo khoảng dời lịch thay vì số ngày báo trước: đơn #3 đổi đúng ngày nhận sang 6 ngày sau được miễn phí (đúng ra 30%); đơn #1 dời 1 ngày bị thu 15% (đúng ra miễn phí); dời về sớm hơn (số âm) luôn miễn phí. | `between(today, stay.getCheckInDate())` với `today` lấy từ `pawcare.today`; nếu `< 0` trả 409, sau đó mới tính phí. |

Vấn đề khác trong cùng đoạn mã (ngoài 3 lỗi trên): không chặn ngày mới trùng ngày cũ hoặc trước TODAY; không lưu lịch sử và luôn trả `List.of()`.

---

## 6. Rà soát thay đổi, Build React & Lịch sử Git
Dán kết quả `git log --oneline`, `git diff --stat` (hoặc `git log --stat -n 3`), `git status` và kết quả `npm run build` ở `frontend/`:

```text
$ git log --oneline          (chụp trước commit chứa chính phiếu này)
5ddfa01 docs: add README and submission sheet with diff review and honest run status
f59e7fe test: add end-to-end API check script; build: compile Java as UTF-8
3ee55f4 feat(ui): connect list, create, cancel, reschedule, complete and daily report
b7216f9 feat(billing): complete stays with PAW10 and daily occupancy/revenue report
10167db feat(reschedule): notice-based fee, 2-change limit and persisted history
fb5ab37 feat(stays): list, filter, create and cancel stays with capacity lock
4dc4631 docs: add agent rules, spec with edge cases and step plan
6d747d8 chore: import PawCare starter kit (unmodified baseline)

$ git diff --stat <commit gốc> HEAD -- pawcare-clinic scripts sample-agent.diff
pawcare-clinic/backend/build.gradle                |   4 +
 .../com/pawcare/controller/ReportController.java   |  23 ++
 .../com/pawcare/controller/StayController.java     |  61 +++++
 .../java/com/pawcare/dto/CompleteStayRequest.java  |   4 +
 .../java/com/pawcare/dto/CreateStayRequest.java    |   5 +
 .../src/main/java/com/pawcare/dto/DailyReport.java |  17 ++
 .../java/com/pawcare/dto/RescheduleRequest.java    |   4 +
 .../java/com/pawcare/dto/RescheduleResponse.java   |   8 +
 .../java/com/pawcare/exception/ApiException.java   |  28 +++
 .../pawcare/exception/GlobalExceptionHandler.java  |  22 ++
 .../main/java/com/pawcare/model/KennelLock.java    |  17 ++
 .../main/java/com/pawcare/model/KennelType.java    |  16 ++
 .../main/java/com/pawcare/model/RescheduleLog.java |  55 +++++
 .../src/main/java/com/pawcare/model/Stay.java      |  96 ++++++++
 .../main/java/com/pawcare/model/StayStatus.java    |   7 +
 .../pawcare/repository/KennelLockRepository.java   |  16 ++
 .../repository/RescheduleLogRepository.java        |   9 +
 .../com/pawcare/repository/StayRepository.java     |  23 ++
 .../java/com/pawcare/service/CapacityGuard.java    |  35 +++
 .../main/java/com/pawcare/service/InputParser.java |  33 +++
 .../java/com/pawcare/service/ReportService.java    |  41 ++++
 .../main/java/com/pawcare/service/StayRules.java   |  39 ++++
 .../main/java/com/pawcare/service/StayService.java | 137 +++++++++++
 pawcare-clinic/database/init.sql                   |  27 ++-
 pawcare-clinic/frontend/index.html                 |   1 +
 pawcare-clinic/frontend/src/App.jsx                | 255 +++++++++++++++------
 pawcare-clinic/frontend/src/api.js                 |  30 +++
 .../frontend/src/components/DailyReport.jsx        |  43 ++++
 .../frontend/src/components/StayDetail.jsx         |  84 +++++++
 pawcare-clinic/frontend/src/format.js              |   1 +
 pawcare-clinic/frontend/src/styles.css             |   3 +
 scripts/verify.mjs                                 | 104 +++++++++
 32 files changed, 1176 insertions(+), 72 deletions(-)

$ npm run build              (trong pawcare-clinic/frontend)
> pawcare-frontend@1.0.0 build
> vite build

vite v5.4.21 building for production...
transforming...
✓ 35 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.46 kB │ gzip:  0.30 kB
dist/assets/index-DE_WHfhv.css    1.08 kB │ gzip:  0.53 kB
dist/assets/index-CcifApgQ.js   151.71 kB │ gzip: 48.82 kB
✓ built in 683ms
```

Rà soát diff: thay đổi nằm trong backend, frontend, `init.sql` và `scripts/`; `sample-agent.diff` không đổi; không thêm dependency.
