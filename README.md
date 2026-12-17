# PawCare Clinic – Quản lý lịch lưu trú thú cưng

Java 17 · Spring Boot 3 · Gradle · MySQL 8 · React + Vite

## Chạy dự án
Đặt `DB_USERNAME`, `DB_PASSWORD` bằng biến môi trường (không commit).

```powershell
# Windows PowerShell, từ thư mục pawcare-clinic
Get-Content database/init.sql | mysql -u root -p
cd backend; $env:DB_PASSWORD="..."; $env:PAWCARE_TODAY="2026-12-20"; gradle bootRun
# terminal khác
cd frontend; npm install; npm run dev
```
```bash
# macOS
mysql -u root -p < database/init.sql
cd backend && DB_PASSWORD=... PAWCARE_TODAY=2026-12-20 gradle bootRun
cd frontend && npm install && npm run dev
```
Mở http://localhost:5173.

## Kiểm chứng
Nạp lại `init.sql` (bắt buộc, vì schema đã mở rộng), chạy backend, rồi từ thư mục gốc:

```bash
node scripts/verify.mjs      # ghi kết quả vào docs/evidence.txt
```

Tài liệu: [AGENTS.md](AGENTS.md) · [đặc tả](docs/spec.md) · [kế hoạch](docs/plan.md) · [phiếu nộp bài](submission.md)
