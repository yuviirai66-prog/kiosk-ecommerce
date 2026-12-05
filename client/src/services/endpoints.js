import api from './api';

const data = (p) => p.then((r) => r.data);

export const authApi = {
  register: (body) => data(api.post('/auth/register', body)),
  login: (body) => data(api.post('/auth/login', body)),
  me: () => data(api.get('/auth/me')),
  updateProfile: (body) => data(api.put('/auth/profile', body)),
  changePassword: (body) => data(api.put('/auth/password', body)),
  forgot: (body) => data(api.post('/auth/forgot-password', body)),
  reset: (token, body) => data(api.post(`/auth/reset-password/${token}`, body)),
};

export const categoryApi = {
  list: () => data(api.get('/categories')),
  create: (body) => data(api.post('/categories', body)),
  update: (id, body) => data(api.put(`/categories/${id}`, body)),
  remove: (id) => data(api.delete(`/categories/${id}`)),
};

export const productApi = {
  list: (params) => data(api.get('/products', { params })),
  get: (id) => data(api.get(`/products/${id}`)),
  create: (body) => data(api.post('/products', body)),
  update: (id, body) => data(api.put(`/products/${id}`, body)),
  remove: (id) => data(api.delete(`/products/${id}`)),
  reviews: (id) => data(api.get(`/products/${id}/reviews`)),
  addReview: (id, body) => data(api.post(`/products/${id}/reviews`, body)),
};

export const cartApi = {
  get: () => data(api.get('/cart')),
  add: (body) => data(api.post('/cart', body)),
  update: (itemId, quantity) => data(api.put(`/cart/${itemId}`, { quantity })),
  remove: (itemId) => data(api.delete(`/cart/${itemId}`)),
  clear: () => data(api.delete('/cart')),
};

export const wishlistApi = {
  get: () => data(api.get('/wishlist')),
  toggle: (productId) => data(api.post(`/wishlist/${productId}`)),
};

export const addressApi = {
  list: () => data(api.get('/addresses')),
  create: (body) => data(api.post('/addresses', body)),
  update: (id, body) => data(api.put(`/addresses/${id}`, body)),
  remove: (id) => data(api.delete(`/addresses/${id}`)),
};

export const orderApi = {
  create: (body) => data(api.post('/orders', body)),
  mine: (params) => data(api.get('/orders/mine', { params })),
  get: (id) => data(api.get(`/orders/${id}`)),
  cancel: (id) => data(api.put(`/orders/${id}/cancel`)),
  all: (params) => data(api.get('/orders', { params })),
  updateStatus: (id, status) => data(api.put(`/orders/${id}/status`, { status })),
};

export const adminApi = {
  stats: () => data(api.get('/admin/stats')),
  users: (params) => data(api.get('/admin/users', { params })),
  updateUser: (id, body) => data(api.put(`/admin/users/${id}`, body)),
};
