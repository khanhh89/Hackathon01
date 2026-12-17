import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import { money } from "./format.js";
import StayDetail from "./components/StayDetail.jsx";
import DailyReport from "./components/DailyReport.jsx";

const INITIAL_FORM = {
  petName: "",
  ownerName: "",
  kennelType: "SMALL",
  checkInDate: "2026-12-24",
  nights: 2,
};

const NO_FILTER = { petName: "", status: "" };

export default function App() {
  const [today, setToday] = useState("...");
  const [stays, setStays] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filter, setFilter] = useState(NO_FILTER);
  const [appliedFilter, setAppliedFilter] = useState(NO_FILTER);
  const [detail, setDetail] = useState(null);
  const [reportDate, setReportDate] = useState("2026-12-26");
  const [report, setReport] = useState(null);
  const [banner, setBanner] = useState(null);

  const showError = useCallback((error) => setBanner({ type: "err", text: error.message }), []);

  const loadStays = useCallback(async () => {
    setStays(await api.listStays(appliedFilter.petName, appliedFilter.status));
  }, [appliedFilter]);

  useEffect(() => {
    api.health().then((data) => setToday(data.today)).catch(showError);
  }, [showError]);

  useEffect(() => {
    loadStays().catch(showError);
  }, [loadStays, showError]);

  /** Runs a change, then refreshes the list and the report that is on screen. */
  async function run(action) {
    setBanner(null);
    try {
      const message = await action();
      setBanner({ type: "ok", text: message });
      await loadStays();
      if (report) setReport(await api.dailyReport(report.date));
    } catch (error) {
      showError(error);
    }
  }

  async function openDetail(stay) {
    setBanner(null);
    try {
      setDetail({ stay, history: await api.history(stay.id) });
    } catch (error) {
      showError(error);
    }
  }

  const createStay = (e) => {
    e.preventDefault();
    run(async () => {
      const stay = await api.createStay({ ...form, nights: Number(form.nights) });
      setForm(INITIAL_FORM);
      return `Đã tạo đơn #${stay.id}, tổng tiền ${money(stay.totalPrice)}.`;
    });
  };

  const cancelStay = (stay) => {
    if (!window.confirm(`Huỷ đơn #${stay.id} của ${stay.petName}?`)) return;
    run(async () => {
      const updated = await api.cancelStay(stay.id);
      if (detail?.stay.id === stay.id) setDetail({ ...detail, stay: updated });
      return `Đã huỷ đơn #${stay.id}.`;
    });
  };

  const reschedule = (id, newDate) =>
    run(async () => {
      const result = await api.rescheduleStay(id, newDate);
      setDetail({ stay: result.stay, history: result.history });
      return `Đã đổi lịch đơn #${id}, phí lần này ${money(result.fee)}.`;
    });

  const complete = (id, loyaltyCode) =>
    run(async () => {
      const stay = await api.completeStay(id, loyaltyCode);
      setDetail((current) => ({ ...current, stay }));
      return `Đơn #${id} đã hoàn tất, thực thu ${money(stay.finalAmount)}.`;
    });

  const viewReport = async () => {
    setBanner(null);
    try {
      setReport(await api.dailyReport(reportDate));
    } catch (error) {
      setReport(null);
      showError(error);
    }
  };

  return (
    <div>
      <h1>PawCare - Quản lý lịch lưu trú thú cưng</h1>
      <div className="meta">Ngày hệ thống (TODAY): {today}</div>

      {banner && (
        <div className={`banner sticky ${banner.type}`} role="status">
          {banner.text}
        </div>
      )}

      <div className="card">
        <h3>Tạo đơn lưu trú mới</h3>
        <form className="form-grid" onSubmit={createStay}>
          <input
            name="petName"
            placeholder="Tên thú cưng"
            value={form.petName}
            onChange={(e) => setForm({ ...form, petName: e.target.value })}
            required
          />
          <input
            name="ownerName"
            placeholder="Tên chủ nuôi"
            value={form.ownerName}
            onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            required
          />
          <select
            name="kennelType"
            value={form.kennelType}
            onChange={(e) => setForm({ ...form, kennelType: e.target.value })}
          >
            <option value="SMALL">Chuồng SMALL (200.000/đêm)</option>
            <option value="LARGE">Chuồng LARGE (250.000/đêm)</option>
          </select>
          <input
            name="checkInDate"
            type="date"
            value={form.checkInDate}
            onChange={(e) => setForm({ ...form, checkInDate: e.target.value })}
            required
          />
          <input
            name="nights"
            type="number"
            min="1"
            max="30"
            value={form.nights}
            onChange={(e) => setForm({ ...form, nights: e.target.value })}
            required
          />
          <button type="submit">Đặt lịch</button>
        </form>
      </div>

      <div className="card">
        <h3>Danh sách đơn lưu trú</h3>
        <form
          className="filter-row"
          onSubmit={(e) => {
            e.preventDefault();
            setBanner(null);
            setAppliedFilter({ ...filter });
          }}
        >
          <input
            name="filterName"
            placeholder="Tìm theo tên thú cưng..."
            value={filter.petName}
            onChange={(e) => setFilter({ ...filter, petName: e.target.value })}
          />
          <select
            name="filterStatus"
            value={filter.status}
            onChange={(e) => setFilter({ ...filter, status: e.target.value })}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="BOOKED">BOOKED</option>
            <option value="CANCELLED">CANCELLED</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
          <button type="submit">Lọc</button>
        </form>

        <div className="table-scroll">
          <table data-testid="stays">
            <thead>
              <tr>
                <th>ID</th>
                <th>Thú cưng</th>
                <th>Chủ nuôi</th>
                <th>Chuồng</th>
                <th>Ngày nhận</th>
                <th>Số đêm</th>
                <th>Tổng tiền</th>
                <th>Phí đổi</th>
                <th>Số lần đổi</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {stays.length === 0 ? (
                <tr>
                  <td colSpan="11">Không có đơn phù hợp.</td>
                </tr>
              ) : (
                stays.map((stay) => (
                  <tr key={stay.id}>
                    <td>{stay.id}</td>
                    <td>{stay.petName}</td>
                    <td>{stay.ownerName}</td>
                    <td>{stay.kennelType}</td>
                    <td>{stay.checkInDate}</td>
                    <td>{stay.nights}</td>
                    <td>{money(stay.totalPrice)}</td>
                    <td>{money(stay.totalFee)}</td>
                    <td>{stay.rescheduleCount}</td>
                    <td>{stay.status}</td>
                    <td className="actions">
                      <button type="button" className="secondary" onClick={() => openDetail(stay)}>
                        Chi tiết
                      </button>
                      {stay.status === "BOOKED" && (
                        <button type="button" onClick={() => cancelStay(stay)}>
                          Huỷ
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {detail && (
        <StayDetail
          key={detail.stay.id}
          stay={detail.stay}
          history={detail.history}
          onReschedule={reschedule}
          onComplete={complete}
          onClose={() => setDetail(null)}
        />
      )}

      <div className="card">
        <h3>Báo cáo công suất và doanh thu theo ngày</h3>
        <div className="filter-row">
          <input
            name="reportDate"
            type="date"
            value={reportDate}
            onChange={(e) => setReportDate(e.target.value)}
          />
          <button type="button" onClick={viewReport}>
            Xem báo cáo
          </button>
        </div>
        {report && <DailyReport report={report} />}
      </div>
    </div>
  );
}
