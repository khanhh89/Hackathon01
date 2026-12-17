export const money = (value) => (value == null ? "-" : `${value.toLocaleString("vi-VN")} đ`);
