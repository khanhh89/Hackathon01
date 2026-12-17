import { useState } from "react";
import { money } from "../format.js";

export default function StayDetail({ stay, history, onReschedule, onComplete, onClose }) {
  const [newDate, setNewDate] = useState("");
  const [loyaltyCode, setLoyaltyCode] = useState("");
  const booked = stay.status === "BOOKED";

  return (
    <div className="card" data-testid="stay-detail">
      <h3>
        Đơn #{stay.id} – {stay.petName} ({stay.status})
      </h3>
      <p>
        Tiền phòng {money(stay.totalPrice)} · Phí đổi {money(stay.totalFee)} · Giảm giá {money(stay.discount)} ·
        Thực thu {money(stay.finalAmount)}
      </p>

      {booked && (
        <>
          <form
            className="filter-row"
            onSubmit={(e) => {
              e.preventDefault();
              onReschedule(stay.id, newDate);
            }}
          >
            <label>
              Ngày nhận mới{" "}
              <input type="date" name="newDate" value={newDate} onChange={(e) => setNewDate(e.target.value)} required />
            </label>
            <button type="submit">Đổi lịch</button>
          </form>
          <form
            className="filter-row"
            onSubmit={(e) => {
              e.preventDefault();
              onComplete(stay.id, loyaltyCode);
            }}
          >
            <input
              name="loyaltyCode"
              placeholder="Mã ưu đãi (không bắt buộc)"
              value={loyaltyCode}
              onChange={(e) => setLoyaltyCode(e.target.value)}
            />
            <button type="submit">Hoàn tất &amp; thanh toán</button>
          </form>
        </>
      )}

      <h4>Lịch sử đổi lịch</h4>
      {history.length === 0 ? (
        <p>Chưa đổi lịch lần nào.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Ngày cũ</th>
              <th>Ngày mới</th>
              <th>Báo trước</th>
              <th>Phí</th>
              <th>Ngày thực hiện</th>
            </tr>
          </thead>
          <tbody>
            {history.map((log) => (
              <tr key={log.id}>
                <td>{log.oldDate}</td>
                <td>{log.newDate}</td>
                <td>{log.daysNotice} ngày</td>
                <td>{money(log.fee)}</td>
                <td>{log.changedOn}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button type="button" className="secondary" onClick={onClose}>
        Đóng
      </button>
    </div>
  );
}
