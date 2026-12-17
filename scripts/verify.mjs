// End-to-end check against a running backend. Usage (from repo root):
//   1. reload database/init.sql   2. start the backend   3. node scripts/verify.mjs
import { writeFileSync } from "node:fs";

const BASE = process.env.API_URL || "http://localhost:8080/api";
const lines = [];
let failed = 0;

const log = (text) => {
  console.log(text);
  lines.push(text);
};

async function send(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

async function check(title, method, path, body, status, test = () => true) {
  const res = await send(method, path, body);
  const ok = res.status === status && test(res.data);
  if (!ok) failed++;
  log(`${ok ? "PASS" : "FAIL"} | ${title}`);
  log(`  > ${method} ${path}${body === undefined ? "" : " " + JSON.stringify(body)}`);
  log(`  < ${res.status} ${JSON.stringify(res.data)}`);
  return res.data;
}

const stay = (petName, kennelType, checkInDate, nights) => ({ petName, ownerName: "Test", kennelType, checkInDate, nights });
const move = (id, newCheckInDate) => [`/stays/${id}/reschedule`, { newCheckInDate }];

const start = await send("GET", "/stays");
if (start.data.length !== 9 || start.data.some((s) => s.rescheduleCount !== 0)) {
  console.error("Dữ liệu không còn nguyên. Nạp lại database/init.sql rồi chạy lại.");
  process.exit(2);
}

log("=== VẤN ĐỀ 1 ===");
await check("health, TODAY mặc định", "GET", "/health", undefined, 200, (d) => d.today === "2026-12-20");
await check("danh sách 9 đơn, tăng dần id", "GET", "/stays", undefined, 200, (d) => d.map((s) => s.id).join() === "1,2,3,4,5,6,7,8,9");
await check('lọc "  milo "', "GET", "/stays?petName=%20%20milo%20%20", undefined, 200, (d) => d.length === 1 && d[0].petName === "Milo");
await check("lọc CANCELLED", "GET", "/stays?status=CANCELLED", undefined, 200, (d) => d.length === 1 && d[0].id === 4);
await check("trạng thái sai", "GET", "/stays?status=XYZ", undefined, 400, (d) => !!d.error);
const big = await check("tạo LARGE 10 đêm", "POST", "/stays", stay("Rex", "LARGE", "2026-12-24", 10), 201, (d) => d.totalPrice === 2500000 && d.status === "BOOKED");
await check("ngày không có thật", "POST", "/stays", stay("A", "SMALL", "2026-02-31", 1), 400);
await check("ngày quá khứ", "POST", "/stays", stay("A", "SMALL", "2026-12-19", 1), 400);
for (const nights of [0, 31, 2.5]) {
  await check(`nights = ${nights}`, "POST", "/stays", stay("A", "SMALL", "2026-12-24", nights), 400);
}
await check("tên rỗng", "POST", "/stays", stay("   ", "SMALL", "2026-12-24", 1), 400);
await check("SMALL ngày 26/12 đã đủ 4", "POST", "/stays", stay("A", "SMALL", "2026-12-26", 1), 409);
const extra = await check("LARGE ngày 26/12 vẫn còn chỗ", "POST", "/stays", stay("Leo", "LARGE", "2026-12-26", 1), 201);
await check("huỷ đơn BOOKED", "POST", `/stays/${extra.id}/cancel`, undefined, 200, (d) => d.status === "CANCELLED");
await check("dòng đã huỷ vẫn còn", "GET", "/stays?petName=Leo", undefined, 200, (d) => d.length === 1 && d[0].status === "CANCELLED");
await check("huỷ đơn đã huỷ", "POST", `/stays/${extra.id}/cancel`, undefined, 409);
await check("huỷ đơn COMPLETED", "POST", "/stays/5/cancel", undefined, 409);
await check("huỷ đơn không tồn tại", "POST", "/stays/999/cancel", undefined, 404);

const race = await Promise.all(Array.from({ length: 6 }, (_, i) => send("POST", "/stays", stay(`Race${i}`, "SMALL", "2027-01-05", 1))));
const codes = race.map((r) => r.status).sort().join();
if (codes !== "201,201,201,201,409,409") failed++;
log(`${codes === "201,201,201,201,409,409" ? "PASS" : "FAIL"} | 6 request song song tranh 4 chỗ -> ${codes}`);

log("\n=== VẤN ĐỀ 2 ===");
await check("báo trước 5 ngày: miễn phí", "POST", ...move(1, "2026-12-27"), 200, (d) => d.fee === 0 && d.stay.rescheduleCount === 1);
await check("báo trước 2 ngày: 15%", "POST", ...move(2, "2026-12-29"), 200, (d) => d.fee === 90000 && d.stay.totalFee === 90000);
const soon = await check("tạo đơn nhận ngày mai", "POST", "/stays", stay("Mimi", "LARGE", "2026-12-21", 1), 201);
await check("báo trước 1 ngày: 15%", "POST", ...move(soon.id, "2026-12-23"), 200, (d) => d.fee === 37500);
await check("đổi trong ngày: 30% (LARGE còn chỗ dù SMALL đầy)", "POST", ...move(3, "2026-12-26"), 200, (d) => d.fee === 150000);
await check("trùng ngày cũ", "POST", ...move(1, "2026-12-27"), 400);
await check("ngày mới ở quá khứ", "POST", ...move(1, "2026-12-19"), 400);
await check("ngày mới không có thật", "POST", ...move(1, "2026-02-31"), 400);
await check("chuyển vào ngày SMALL đã đầy", "POST", ...move(1, "2026-12-26"), 409);
await check("đổi lần 2", "POST", ...move(1, "2026-12-28"), 200, (d) => d.stay.rescheduleCount === 2 && d.history.length === 2);
await check("đổi lần 3", "POST", ...move(1, "2026-12-30"), 409);
await check("đổi đơn CANCELLED", "POST", ...move(4, "2026-12-30"), 409);
await check("đổi đơn COMPLETED", "POST", ...move(5, "2026-12-30"), 409);
await check("đổi đơn không tồn tại", "POST", ...move(999, "2026-12-30"), 404);
await check("lịch sử đơn #1", "GET", "/stays/1/history", undefined, 200, (d) => d.length === 2 && d[0].oldDate === "2026-12-25" && d[0].daysNotice === 5);

log("\n=== VẤN ĐỀ 3 ===");
await check("hoàn tất #2 với PAW10", "POST", "/stays/2/complete", { loyaltyCode: "PAW10" }, 200, (d) => d.discount === 60000 && d.finalAmount === 630000);
await check("PAW10 cho đơn 1 đêm", "POST", "/stays/6/complete", { loyaltyCode: "PAW10" }, 400);
await check("mã không hợp lệ", "POST", "/stays/1/complete", { loyaltyCode: "SALE50" }, 400);
await check("hoàn tất không mã", "POST", "/stays/6/complete", {}, 200, (d) => d.discount === 0 && d.finalAmount === 200000);
await check("PAW10 chạm trần 100.000", "POST", `/stays/${big.id}/complete`, { loyaltyCode: "PAW10" }, 200, (d) => d.discount === 100000 && d.finalAmount === 2400000);
await check("đổi lịch sau COMPLETED", "POST", ...move(2, "2026-12-30"), 409);
await check("huỷ sau COMPLETED", "POST", "/stays/2/cancel", undefined, 409);
await check("hoàn tất lần nữa", "POST", "/stays/2/complete", {}, 409);
await check("hoàn tất đơn không tồn tại", "POST", "/stays/999/complete", {}, 404);
await check("báo cáo 29/12", "GET", "/reports/daily?date=2026-12-29", undefined, 200,
  (d) => d.completedCount === 1 && d.grossRevenue === 600000 && d.totalFee === 90000 && d.totalDiscount === 60000 && d.finalRevenue === 630000);
await check("báo cáo 26/12", "GET", "/reports/daily?date=2026-12-26", undefined, 200,
  (d) => d.small.used === 3 && d.small.available === 1 && d.large.used === 1 && d.large.available === 3 && d.completedCount === 1 && d.finalRevenue === 200000);
await check("báo cáo thiếu ngày", "GET", "/reports/daily", undefined, 400);
await check("báo cáo sai định dạng", "GET", "/reports/daily?date=26-12-2026", undefined, 400);

log(`\nKết quả: ${failed === 0 ? "TẤT CẢ PASS" : failed + " ca FAIL"}`);
writeFileSync(new URL("../docs/evidence.txt", import.meta.url), lines.join("\n") + "\n");
process.exit(failed ? 1 : 0);
