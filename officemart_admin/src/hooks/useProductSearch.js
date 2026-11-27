import { useEffect, useState } from 'react';
import axios from 'axios';
import { getProducts } from '../api/products';
import { getErrorMessage } from '../utils/errorMessage';

export const PAGE_SIZE = 10;

export function useProductSearch({ q, category, status, page }) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    // Mỗi lần tham số đổi: tạo controller mới, cleanup huỷ request cũ
    const controller = new AbortController();
    setLoading(true);
    setError('');

    const params = { page, limit: PAGE_SIZE };
    if (q) params.q = q;
    if (category) params.category = category;
    if (status) params.status = status;

    getProducts(params, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setProducts(res.data.data);
        setTotal(res.data.total);
        setLoading(false);
      })
      .catch((err) => {
        if (axios.isCancel(err) || controller.signal.aborted) return;
        setError(getErrorMessage(err));
        setLoading(false);
      });

    return () => controller.abort();
  }, [q, category, status, page, reloadKey]);

  return { products, total, loading, error, reload: () => setReloadKey((k) => k + 1) };
}

export default useProductSearch;
