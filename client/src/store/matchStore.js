import { create } from 'zustand';
import api from '../services/api.js';

/**
 * Match store using Zustand
 * Manages match data and filtering
 */
const useMatchStore = create((set, get) => ({
  // State
  matches: [],
  filters: {
    city: '',
    country: '',
    category: ''
  },
  isLoading: false,
  error: null,

  /**
   * Fetch matches for current user
   * @param {Object} customFilters - Optional filters to override store filters
   */
  fetchMatches: async (customFilters = null) => {
    set({ isLoading: true, error: null });
    try {
      const filtersToUse = customFilters || get().filters;

      // Build query params
      const params = {};
      if (filtersToUse.city) params.city = filtersToUse.city;
      if (filtersToUse.country) params.country = filtersToUse.country;
      if (filtersToUse.category) params.category = filtersToUse.category;

      const response = await api.get('/matches', { params });
      set({
        matches: response.data.matches,
        isLoading: false,
        error: null
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch matches';
      set({
        matches: [],
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Get match details with specific user
   * @param {String} userId - User ID to check match with
   */
  getMatchWithUser: async (userId) => {
    try {
      const response = await api.get(`/matches/${userId}`);
      return response.data.match;
    } catch (error) {
      console.error('Error fetching match details:', error);
      throw error;
    }
  },

  /**
   * Set filters and optionally refetch matches
   * @param {Object} newFilters - New filter values
   * @param {Boolean} autoFetch - Whether to automatically fetch matches
   */
  setFilters: async (newFilters, autoFetch = false) => {
    set((state) => ({
      filters: { ...state.filters, ...newFilters }
    }));

    if (autoFetch) {
      await get().fetchMatches();
    }
  },

  /**
   * Clear all filters
   */
  clearFilters: async (autoFetch = false) => {
    set({
      filters: { city: '', country: '', category: '' }
    });

    if (autoFetch) {
      await get().fetchMatches();
    }
  },

  /**
   * Clear error message
   */
  clearError: () => {
    set({ error: null });
  },

  /**
   * Clear all matches
   */
  clearMatches: () => {
    set({ matches: [] });
  }
}));

export default useMatchStore;
