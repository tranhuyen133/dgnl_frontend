export function formatPrice(price) {
  const value = Number(price);
  if (!Number.isFinite(value)) return '0 ₫';
  return `${new Intl.NumberFormat('vi-VN').format(value)} ₫`;
}
