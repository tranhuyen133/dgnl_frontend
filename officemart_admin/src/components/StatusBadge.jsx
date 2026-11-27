export default function StatusBadge({ status }) {
  const isActive = status === 'active';
  return (
    <span
      className={`status-badge ${isActive ? 'status-active' : 'status-inactive'}`}
      data-testid="product-status"
    >
      {isActive ? 'Đang bán' : 'Ngừng bán'}
    </span>
  );
}
