import { useNavigate } from 'react-router-dom';
import { categoryNames } from '../data/sample';
import { useCategories } from '../context/CategoryContext';
import { formatPrice } from '../utils/format';
import StatusBadge from './StatusBadge';

export default function ProductRow({ product, onDelete }) {
  const navigate = useNavigate();
  const { categoryMap } = useCategories();
  const categoryName = categoryMap[product.category] ?? categoryNames[product.category] ?? product.category;

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryName}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="out-of-stock">Hết hàng</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <StatusBadge status={product.status} />
      </td>
      <td data-label="Thao tác">
        <div className="actions">
          <button
            type="button"
            className="btn"
            data-testid="edit-button"
            onClick={() => navigate(`/products/${product.id}/edit`)}
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn btn-danger"
            data-testid="delete-button"
            onClick={() => onDelete?.(product)}
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
