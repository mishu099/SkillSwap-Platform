import { create } from 'zustand';
import api from '../services/api';

const useRatingStore = create((set, get) => ({
  ratings: [],
  userRatings: [],
  myRatings: [],
  loading: false,
  error: null,

  // Create a rating
  createRating: async (ratingData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/ratings', ratingData);
      set((state) => ({
        myRatings: [response.data.data, ...state.myRatings],
        loading: false
      }));
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit rating';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Get ratings for a user
  fetchUserRatings: async (userId, page = 1, limit = 10) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/ratings/user/${userId}`, {
        params: { page, limit }
      });
      set({ userRatings: response.data.data, loading: false });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch user ratings';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Get ratings for a request
  fetchRequestRatings: async (requestId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/ratings/request/${requestId}`);
      set({ ratings: response.data.data, loading: false });
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch request ratings';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Get my ratings (ratings I've given)
  fetchMyRatings: async (page = 1, limit = 10) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/ratings/my-ratings', {
        params: { page, limit }
      });
      set({ myRatings: response.data.data, loading: false });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch your ratings';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Check if user can rate a request
  canRateRequest: async (requestId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/ratings/can-rate/${requestId}`);
      set({ loading: false });
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to check rating eligibility';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Clear error
  clearError: () => set({ error: null })
}));

export default useRatingStore;
