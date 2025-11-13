import api from './api';

export const wishlistService = {
  getWishlist: async () => {
    return await api.get('/wishlist');
  },

  addToWishlist: async (productId) => {
    return await api.post('/wishlist', { productId });
  },

  toggleWishlist: async (productId) => {
    return await api.post('/wishlist/toggle', { productId });
  },

  removeFromWishlist: async (productId) => {
    return await api.delete(`/wishlist/${productId}`);
  },

  clearWishlist: async () => {
    return await api.delete('/wishlist');
  }
};
