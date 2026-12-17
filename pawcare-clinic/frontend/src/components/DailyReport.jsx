import { money } from "../format.js";

export default function DailyReport({ report }) {
  return (
    <div data-testid="report">
      <h4>Công suất ngày {report.date} (đơn BOOKED)</h4>
      <table>
        <thead>
          <tr>
            <th>Loại chuồng</th>
            <th>Đã dùng</th>
            <th>Còn trống</th>
            <th>Tổng</th>
          </tr>
        </thead>
        <tbody>
          {[
            ["SMALL", report.small],
            ["LARGE", report.large],
          ].map(([type, slot]) => (
            <tr key={type}>
              <td>{type}</td>
              <td>{slot.used}</td>
              <td>{slot.available}</td>
              <td>{slot.total}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h4>Doanh thu (đơn COMPLETED nhận chuồng ngày này)</h4>
      <table>
        <tbody>
          <tr><th>Số đơn hoàn tất</th><td>{report.completedCount}</td></tr>
          <tr><th>Doanh thu gốc</th><td>{money(report.grossRevenue)}</td></tr>
          <tr><th>Tổng phí đổi lịch</th><td>{money(report.totalFee)}</td></tr>
          <tr><th>Tổng giảm giá</th><td>{money(report.totalDiscount)}</td></tr>
          <tr><th>Doanh thu thực thu</th><td>{money(report.finalRevenue)}</td></tr>
        </tbody>
      </table>
    </div>
  );
}
