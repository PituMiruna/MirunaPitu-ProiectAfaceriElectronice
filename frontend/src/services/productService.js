import api from './api';

export const productService = {
  getProducts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `/products?${queryString}` : '/products';
    return await api.get(url);
  },

  getProduct: async (slug) => {
    return await api.get(`/products/${slug}`);
  },

  getRelatedProducts: async (slug, limit = 4) => {
    return await api.get(`/products/${slug}/related?limit=${limit}`);
  },

  createProduct: async (productData) => {
    return await api.post('/products', productData);
  },

  updateProduct: async (id, productData) => {
    return await api.put(`/products/${id}`, productData);
  },

  deleteProduct: async (id) => {
    return await api.delete(`/products/${id}`);
  }
};
