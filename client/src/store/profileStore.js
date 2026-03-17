import { create } from 'zustand';
import api from '../services/api.js';

/**
 * Profile store using Zustand
 * Manages user profile and skills state
 */
const useProfileStore = create((set, get) => ({
  // State
  profile: null,
  skills: [],
  categories: [],
  isLoading: false,
  error: null,

  /**
   * Fetch all skills
   * @param {Object} params - Query parameters (search, category, page, limit)
   */
  fetchSkills: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/skills', { params });
      set({
        skills: response.data.skills,
        isLoading: false
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch skills';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Fetch skill categories
   */
  fetchCategories: async () => {
    try {
      const response = await api.get('/skills/categories');
      set({ categories: response.data.categories });
      return response.data.categories;
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  /**
   * Fetch user profile
   * @param {String} userId - User ID to fetch
   */
  fetchProfile: async (userId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/users/${userId}`);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to fetch profile';
      set({
        profile: null,
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Update user profile
   * @param {Object} profileData - Profile data to update
   */
  updateProfile: async (profileData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put('/users/profile', profileData);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update profile';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Add skill to teach
   * @param {Object} skillData - Skill data
   */
  addSkillToTeach: async (skillData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/skills/users/teach', skillData);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to add skill';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Remove skill to teach
   * @param {String} skillId - Skill ID to remove
   */
  removeSkillToTeach: async (skillId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.delete(`/skills/users/teach/${skillId}`);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to remove skill';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Update skill to teach
   * @param {String} skillId - Skill ID to update
   * @param {Object} skillData - Updated skill data
   */
  updateSkillToTeach: async (skillId, skillData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/skills/users/teach/${skillId}`, skillData);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update skill';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Add skill to learn
   * @param {Object} skillData - Skill data
   */
  addSkillToLearn: async (skillData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/skills/users/learn', skillData);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to add skill';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Remove skill to learn
   * @param {String} skillId - Skill ID to remove
   */
  removeSkillToLearn: async (skillId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.delete(`/skills/users/learn/${skillId}`);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to remove skill';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Update skill to learn
   * @param {String} skillId - Skill ID to update
   * @param {Object} skillData - Updated skill data
   */
  updateSkillToLearn: async (skillId, skillData) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/skills/users/learn/${skillId}`, skillData);
      set({
        profile: response.data.user,
        isLoading: false
      });
      return response.data.user;
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update skill';
      set({
        isLoading: false,
        error: errorMessage
      });
      throw error;
    }
  },

  /**
   * Clear error message
   */
  clearError: () => {
    set({ error: null });
  }
}));

export default useProfileStore;
