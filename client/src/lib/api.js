import axios from 'axios';

export const TOKEN_KEY = 'storeify_token';
export const AUTH_EXPIRED_EVENT = 'storeify:auth-expired';

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 25000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  },
);

const unwrap = async (request) => {
  const response = await request;
  return response.data.data;
};

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.message || error?.message || fallback;

export const getFieldErrors = (error) => {
  const errors = error?.response?.data?.errors;
  return Array.isArray(errors) ? errors : [];
};

export const applyApiErrors = (error, setError) => {
  const errors = getFieldErrors(error);
  errors.forEach((entry) => {
    if (entry.field) {
      setError(entry.field, { type: 'server', message: entry.message });
    }
  });
  return errors.length > 0;
};

export const authApi = {
  login: (payload) => unwrap(api.post('/auth/login', payload)),
  register: (payload) => unwrap(api.post('/auth/register', payload)),
  me: () => unwrap(api.get('/auth/me')),
  updateProfile: (payload) => unwrap(api.patch('/auth/me', payload)),
  changePassword: (payload) => unwrap(api.patch('/auth/password', payload)),
  logout: () => unwrap(api.post('/auth/logout')),
};

export const catalogApi = {
  categories: () => unwrap(api.get('/categories')),
  stores: (params) => unwrap(api.get('/stores', { params: clean(params) })),
  storefront: (slug) => unwrap(api.get(`/stores/${encodeURIComponent(slug)}`)),
  products: (params) => unwrap(api.get('/products', { params: clean(params) })),
  featuredProducts: (limit = 8) =>
    unwrap(api.get('/products/featured', { params: { limit } })),
  product: (id) => unwrap(api.get(`/products/${id}`)),
};

export const cartApi = {
  get: () => unwrap(api.get('/cart')),
  addItem: (productId, quantity = 1) =>
    unwrap(api.post('/cart/items', { productId, quantity })),
  updateItem: (productId, quantity) =>
    unwrap(api.patch(`/cart/items/${productId}`, { quantity })),
  removeItem: (productId) => unwrap(api.delete(`/cart/items/${productId}`)),
  clear: () => unwrap(api.delete('/cart')),
};

export const ordersApi = {
  checkout: (payload) => unwrap(api.post('/orders', payload)),
  list: (params) => unwrap(api.get('/orders', { params: clean(params) })),
  get: (id) => unwrap(api.get(`/orders/${id}`)),
  cancel: (id, reason) => unwrap(api.patch(`/orders/${id}/cancel`, { reason })),
};

export const merchantApi = {
  stats: () => unwrap(api.get('/merchant/stats')),
  getStore: () => unwrap(api.get('/merchant/store')),
  updateStore: (payload) => unwrap(api.put('/merchant/store', payload)),
  products: (params) => unwrap(api.get('/merchant/products', { params: clean(params) })),
  product: (id) => unwrap(api.get(`/merchant/products/${id}`)),
  createProduct: (payload) => unwrap(api.post('/merchant/products', payload)),
  updateProduct: (id, payload) => unwrap(api.patch(`/merchant/products/${id}`, payload)),
  deleteProduct: (id) => unwrap(api.delete(`/merchant/products/${id}`)),
  orders: (params) => unwrap(api.get('/merchant/orders', { params: clean(params) })),
  order: (id) => unwrap(api.get(`/merchant/orders/${id}`)),
  updateOrderStatus: (id, payload) =>
    unwrap(api.patch(`/merchant/orders/${id}/status`, payload)),
};

export const adminApi = {
  stats: () => unwrap(api.get('/admin/stats')),
  users: (params) => unwrap(api.get('/admin/users', { params: clean(params) })),
  updateUserStatus: (id, payload) =>
    unwrap(api.patch(`/admin/users/${id}/status`, payload)),
  stores: (params) => unwrap(api.get('/admin/stores', { params: clean(params) })),
  updateStoreStatus: (id, payload) =>
    unwrap(api.patch(`/admin/stores/${id}/status`, payload)),
  products: (params) => unwrap(api.get('/admin/products', { params: clean(params) })),
  updateProductStatus: (id, payload) =>
    unwrap(api.patch(`/admin/products/${id}/status`, payload)),
  deleteProduct: (id) => unwrap(api.delete(`/admin/products/${id}`)),
  orders: (params) => unwrap(api.get('/admin/orders', { params: clean(params) })),
  order: (id) => unwrap(api.get(`/admin/orders/${id}`)),
};

export const uploadApi = {
  image: (file, folder = 'products') => {
    const form = new FormData();
    form.append('image', file);
    return unwrap(api.post(`/uploads?folder=${folder}`, form));
  },
};
