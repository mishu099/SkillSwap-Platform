import { create } from 'zustand';
import authService from '../services/authService.js';

/**
 * Authentication store using Zustand
 * Manages user authentication state and actions
 */
const useAuthStore = create((set, get) => ({
  // State
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  /**
   * Register a new user
   * @param {Object} userData - Registration data (email, password, firstName, lastName)
   */
  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.register(userData);
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });
      return data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Registration failed';
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Login user
   * @param {Object} credentials - Email and password
   */
  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const data = await authService.login(credentials);
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });
      return data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Login failed';
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Logout user
   */
  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
    } catch (error) {
      // Even if logout fails on server, clear local state
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
    }
  },

  /**
   * Fetch current user from server
   * Called on app initialization to restore session
   */
  refreshAuth: async () => {
    set({ isLoading: true });
    try {
      const data = await authService.getCurrentUser();
      set({
        user: data.user,
        isAuthenticated: true,
        isLoading: false,
        error: null
      });
      return data;
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
    }
  },

  /**
   * Clear error message
   */
  clearError: () => {
    set({ error: null });
  },

  /**
   * Update user data
   * @param {Object} userData - Updated user data
   */
  updateUser: (userData) => {
    set((state) => ({
      user: { ...state.user, ...userData }
    }));
  }
}));

export default useAuthStore;
