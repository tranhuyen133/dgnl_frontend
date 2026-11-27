import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { deleteProduct } from '../api/products';
import { useToast } from '../context/ToastContext';
import { useCategories } from '../context/CategoryContext';
import { getErrorMessage } from '../utils/errorMessage';
import { useProductSearch, PAGE_SIZE } from '../hooks/useProductSearch';
import ProductTable from '../components/ProductTable';
import ConfirmDialog from '../components/ConfirmDialog';
import Pagination from '../components/Pagination';

const STATUSES = ['active', 'inactive'];

// page trên URL không hợp lệ (-3, abc, 1.5) thì coi là 1
function parsePage(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

export default function ProductListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { categories } = useCategories();
  const [searchParams, setSearchParams] = useSearchParams();

  // Đọc mọi tham số từ URL
  const q = (searchParams.get('q') ?? '').trim();
  const category = searchParams.get('category') ?? '';
  const rawStatus = searchParams.get('status') ?? '';
  const status = STATUSES.includes(rawStatus) ? rawStatus : '';
  const page = parsePage(searchParams.get('page'));

  const { products, total, loading, error, reload } = useProductSearch({ q, category, status, page });
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Ghi lên URL: giá trị rỗng và page=1 thì bỏ khỏi URL cho gọn
  function updateParams(changes, options) {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(changes).forEach(([key, value]) => {
        if (value === '' || value == null || (key === 'page' && Number(value) === 1)) next.delete(key);
        else next.set(key, String(value));
      });
      return next;
    }, options);
  }

  // Ô tìm kiếm: giữ chữ đang gõ riêng, sau 400 ms ngừng gõ mới đẩy lên URL
  const [keyword, setKeyword] = useState(q);

  useEffect(() => {
    if (keyword.trim() === q) return;
    const timer = setTimeout(() => updateParams({ q: keyword.trim(), page: 1 }), 400);
    return () => clearTimeout(timer);
  }, [keyword, q]);

  // Back/Forward hoặc mở URL có sẵn: đồng bộ ô tìm kiếm theo URL
  useEffect(() => {
    setKeyword((prev) => (prev.trim() === q ? prev : q));
  }, [q]);

  // page=999 vượt quá số trang: chuyển về trang cuối
  useEffect(() => {
    if (!loading && !error && total > 0 && page > totalPages) {
      updateParams({ page: totalPages }, { replace: true });
    }
  }, [loading, error, total, page, totalPages]);

  // Xoá
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function confirmDelete() {
    setDeleteBusy(true);
    try {
      await deleteProduct(deleting.id);
      showToast('Đã xoá sản phẩm');
      setDeleting(null);
      reload();
    } catch (err) {
      setDeleteError(getErrorMessage(err));
    } finally {
      setDeleteBusy(false);
    }
  }

  let content;
  if (loading) {
    content = <p className="state" data-testid="loading">Đang tải...</p>;
  } else if (error) {
    content = (
      <div className="state state-error">
        <p data-testid="error-message">Không tải được danh sách: {error}</p>
        <button type="button" className="btn" data-testid="retry-button" onClick={reload}>Thử lại</button>
      </div>
    );
  } else if (products.length === 0) {
    content = <p className="state" data-testid="empty-state">Không có sản phẩm nào.</p>;
  } else {
    content = (
      <ProductTable
        products={products}
        onDelete={(p) => { setDeleteError(''); setDeleting(p); }}
      />
    );
  }

  return (
    <>
      <div className="page-head">
        <h1>Sản phẩm</h1>
        <button type="button" className="btn btn-primary" data-testid="add-button" onClick={() => navigate('/products/new')}>
          Thêm sản phẩm
        </button>
      </div>

      <div className="toolbar">
        <input
          type="search"
          className="toolbar-search"
          placeholder="Tìm theo tên hoặc SKU"
          aria-label="Tìm kiếm"
          data-testid="search-input"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <select
          aria-label="Danh mục"
          data-testid="category-filter"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          aria-label="Trạng thái"
          data-testid="status-filter"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value, page: 1 })}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang bán</option>
          <option value="inactive">Ngừng bán</option>
        </select>
      </div>

      {content}

      {!loading && !error && total > 0 && (
        <Pagination page={Math.min(page, totalPages)} totalPages={totalPages} onChange={(p) => updateParams({ page: p })} />
      )}

      {deleting && (
        <ConfirmDialog
          message={`Xoá sản phẩm "${deleting.name}"?`}
          error={deleteError}
          busy={deleteBusy}
          onConfirm={confirmDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </>
  );
}
