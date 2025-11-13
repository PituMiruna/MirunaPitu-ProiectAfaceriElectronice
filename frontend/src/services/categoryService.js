import api from './api';

export const categoryService = {
  getCategories: async (includeInactive = false) => {
    const url = includeInactive ? '/categories?includeInactive=true' : '/categories';
    return await api.get(url);
  },

  getCategoryHierarchy: async () => {
    return await api.get('/categories/hierarchy');
  },

  getCategory: async (slug) => {
    return await api.get(`/categories/${slug}`);
  },

  createCategory: async (categoryData) => {
    return await api.post('/categories', categoryData);
  },

  updateCategory: async (id, categoryData) => {
    return await api.put(`/categories/${id}`, categoryData);
  },

  deleteCategory: async (id) => {
    return await api.delete(`/categories/${id}`);
  }
};
