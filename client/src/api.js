const token = () => localStorage.getItem('erp_token');

async function request(path, options = {}) {
  const headers = { ...options.headers };
  if (token()) headers['Authorization'] = `Bearer ${token()}`;
  if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }
  const res = await fetch(path, { ...options, headers });
  if (!res.ok) {
    const e = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(e.error || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Products
  getProducts: (params = {}) => request('/api/products?' + new URLSearchParams(params)),
  createProduct: (data) => request('/api/products', { method: 'POST', body: data }),
  updateProduct: (id, data) => request(`/api/products/${id}`, { method: 'PUT', body: data }),
  deleteProduct: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  importProducts: (rows) => request('/api/products/import', { method: 'POST', body: { rows } }),
  lookupProduct: (code) => request(`/api/products/lookup?code=${encodeURIComponent(code)}`),

  // Stock
  getStockLogs: (productId) => request(`/api/stock?product_id=${productId}`),
  addStockLog: (data) => request('/api/stock', { method: 'POST', body: data }),

  // Customer prices
  getCustomerPrices: (productId) => request(`/api/customer-prices?product_id=${productId}`),
  addCustomerPrice: (data) => request('/api/customer-prices', { method: 'POST', body: data }),
  deleteCustomerPrice: (id) => request(`/api/customer-prices/${id}`, { method: 'DELETE' }),
};