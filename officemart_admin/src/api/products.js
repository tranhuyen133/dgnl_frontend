import * as client from './axiosClient';

// Chạy được với cả `export default api` và `export const api`
const api = client.default ?? client.api;

// Nếu baseURL đã có /api thì không thêm nữa
const base = (api.defaults.baseURL ?? '').replace(/\/$/, '');
const PREFIX = base.endsWith('/api') ? '' : '/api';

export const getCategories = (signal) => api.get(`${PREFIX}/categories`, { signal });
export const getProducts = (params, signal) => api.get(`${PREFIX}/products`, { params, signal });
export const getProduct = (id, signal) => api.get(`${PREFIX}/products/${id}`, { signal });
export const createProduct = (data) => api.post(`${PREFIX}/products`, data);
export const updateProduct = (id, data) => api.put(`${PREFIX}/products/${id}`, data);
export const deleteProduct = (id) => api.delete(`${PREFIX}/products/${id}`);
