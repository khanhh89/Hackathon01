async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, {
      ...options,
      headers: { "Content-Type": "application/json" },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error("Chưa kết nối được Backend tại cổng 8080.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) {
    throw new Error(data?.error || `Backend trả lỗi ${res.status}`);
  }
  return data;
}

export const api = {
  health: () => request("/health"),
  listStays: (petName, status) => request(`/stays?${new URLSearchParams({ petName, status })}`),
  createStay: (body) => request("/stays", { method: "POST", body }),
  cancelStay: (id) => request(`/stays/${id}/cancel`, { method: "POST" }),
  rescheduleStay: (id, newCheckInDate) =>
    request(`/stays/${id}/reschedule`, { method: "POST", body: { newCheckInDate } }),
  history: (id) => request(`/stays/${id}/history`),
  completeStay: (id, loyaltyCode) =>
    request(`/stays/${id}/complete`, { method: "POST", body: { loyaltyCode } }),
  dailyReport: (date) => request(`/reports/daily?${new URLSearchParams({ date })}`),
};
