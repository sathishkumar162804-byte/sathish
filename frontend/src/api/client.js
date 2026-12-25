const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('vastra_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('vastra_token', token);
  } else {
    localStorage.removeItem('vastra_token');
  }
}

async function request(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error('Cannot reach backend API (http://localhost:8080). Make sure MySQL and Spring Boot are running.');
  }

  if (res.status === 204) {
    return null;
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!res.ok) {
    const err = new Error(data?.message || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  health: () => request('/health'),

  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),

  // Products & Categories
  getCategories: (gender) =>
    request(`/categories${gender ? `?gender=${encodeURIComponent(gender)}` : ''}`),
  getFilterOptions: () => request('/products/filters'),
  getCoupons: () => request('/coupons'),
  getProducts: (params = {}) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v === undefined || v === null || v === '') return;
      if (Array.isArray(v)) {
        v.forEach((item) => {
          if (item !== undefined && item !== null && item !== '') sp.append(k, item);
        });
      } else {
        sp.append(k, String(v));
      }
    });
    const qs = sp.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  getSimilarProducts: (id) => request(`/products/${id}/similar`),
  getReviews: (id) => request(`/products/${id}/reviews`),
  addReview: (id, body) => request(`/products/${id}/reviews`, { method: 'POST', body: JSON.stringify(body) }),

  // Cart
  getCart: (couponCode) =>
    request(`/cart${couponCode ? `?couponCode=${encodeURIComponent(couponCode)}` : ''}`),
  addToCart: (productId, selectedSize, quantity = 1) =>
    request('/cart/items', { method: 'POST', body: JSON.stringify({ productId, selectedSize, quantity }) }),
  updateCartItem: (itemId, body) =>
    request(`/cart/items/${itemId}`, { method: 'PUT', body: JSON.stringify(body) }),
  removeCartItem: (itemId) =>
    request(`/cart/items/${itemId}`, { method: 'DELETE' }),
  applyCoupon: (code) =>
    request('/cart/apply-coupon', { method: 'POST', body: JSON.stringify({ code }) }),

  // Wishlist
  getWishlist: () => request('/wishlist'),
  toggleWishlist: (productId) => request(`/wishlist/toggle/${productId}`, { method: 'POST' }),
  moveToBag: (productId, selectedSize) =>
    request(`/wishlist/move-to-bag/${productId}`, { method: 'POST', body: JSON.stringify({ selectedSize }) }),

  // Addresses
  getAddresses: () => request('/addresses'),
  createAddress: (body) => request('/addresses', { method: 'POST', body: JSON.stringify(body) }),
  updateAddress: (id, body) => request(`/addresses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteAddress: (id) => request(`/addresses/${id}`, { method: 'DELETE' }),

  // Orders
  placeOrder: (body) => request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getOrders: () => request('/orders'),
  getOrder: (id) => request(`/orders/${id}`),
  cancelOrder: (id) => request(`/orders/${id}/cancel`, { method: 'PATCH' }),
};

export function formatINR(amount) {
  const num = Number(amount || 0);
  return 'Rs. ' + Math.round(num).toLocaleString('en-IN');
}
