import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { createProduct, getProduct, updateProduct } from '../api/products';
import { useCategories } from '../context/CategoryContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../utils/errorMessage';
import { toPayload, validateProduct } from '../utils/validateProduct';

const EMPTY_FORM = { name: '', sku: '', category: '', price: '', stock: '', status: 'active' };

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { categories } = useCategories();
  const { showToast } = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Sửa: điền sẵn dữ liệu từ GET /api/products/:id
  useEffect(() => {
    if (!isEdit) {
      setForm(EMPTY_FORM);
      setErrors({});
      setLoading(false);
      setNotFound(false);
      setLoadError('');
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setLoadError('');

    getProduct(id, controller.signal)
      .then((res) => {
        const p = res.data;
        setForm({
          name: p.name,
          sku: p.sku,
          category: p.category,
          price: String(p.price),
          stock: String(p.stock),
          status: p.status,
        });
        setLoading(false);
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        if (err.response?.status === 404) setNotFound(true);
        else setLoadError(getErrorMessage(err));
        setLoading(false);
      });

    return () => controller.abort();
  }, [id, isEdit]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const validation = validateProduct(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSaving(true);
    try {
      if (isEdit) {
        await updateProduct(id, toPayload(form));
        showToast('Đã cập nhật sản phẩm');
      } else {
        await createProduct(toPayload(form));
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const status = err.response?.status;
      const field = err.response?.data?.field;
      const message = getErrorMessage(err);
      if (status === 409) setErrors({ sku: message });
      else if (status === 400 && field) setErrors({ [field]: message });
      else if (status === 404) setNotFound(true);
      else setErrors({ form: message });
      setSaving(false);
    }
  }

  if (loading) return <p className="state" data-testid="loading">Đang tải...</p>;
  if (notFound) {
    return (
      <div className="state">
        <p>Không tìm thấy sản phẩm</p>
        <Link to="/products">Quay lại danh sách</Link>
      </div>
    );
  }
  if (loadError) {
    return (
      <div className="state state-error">
        <p data-testid="error-message">{loadError}</p>
        <Link to="/products">Quay lại danh sách</Link>
      </div>
    );
  }

  const fieldError = (name) =>
    errors[name] && (
      <p className="field-error" data-testid={`field-error-${name}`}>
        {errors[name]}
      </p>
    );

  return (
    <>
      <div className="page-head">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
      </div>

      <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="name">Tên sản phẩm</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} />
          {fieldError('name')}
        </div>

        <div className="form-field">
          <label htmlFor="sku">SKU</label>
          <input id="sku" name="sku" value={form.sku} onChange={handleChange} placeholder="ABC-1234" />
          {fieldError('sku')}
        </div>

        <div className="form-field">
          <label htmlFor="category">Danh mục</label>
          <select id="category" name="category" value={form.category} onChange={handleChange}>
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {fieldError('category')}
        </div>

        <div className="form-field">
          <label htmlFor="price">Giá (₫)</label>
          <input id="price" name="price" inputMode="decimal" value={form.price} onChange={handleChange} />
          {fieldError('price')}
        </div>

        <div className="form-field">
          <label htmlFor="stock">Tồn kho</label>
          <input id="stock" name="stock" inputMode="numeric" value={form.stock} onChange={handleChange} />
          {fieldError('stock')}
        </div>

        <div className="form-field">
          <label htmlFor="status">Trạng thái</label>
          <select id="status" name="status" value={form.status} onChange={handleChange}>
            <option value="active">Đang bán</option>
            <option value="inactive">Ngừng bán</option>
          </select>
          {fieldError('status')}
        </div>

        {errors.form && <p className="field-error">{errors.form}</p>}

        <div className="form-actions">
          <Link to="/products" className="btn">Huỷ</Link>
          <button type="submit" className="btn btn-primary" data-testid="submit-button" disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu'}
          </button>
        </div>
      </form>
    </>
  );
}
