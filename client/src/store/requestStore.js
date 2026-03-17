import { create } from 'zustand';
import api from '../services/api';

const useRequestStore = create((set, get) => ({
  sentRequests: [],
  receivedRequests: [],
  currentRequest: null,
  loading: false,
  error: null,

  // Fetch sent requests
  fetchSentRequests: async (status = null) => {
    set({ loading: true, error: null });
    try {
      const params = status ? { status } : {};
      const response = await api.get('/requests/sent', { params });
      set({ sentRequests: response.data.data, loading: false });
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch sent requests';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Fetch received requests
  fetchReceivedRequests: async (status = null) => {
    set({ loading: true, error: null });
    try {
      const params = status ? { status } : {};
      const response = await api.get('/requests/received', { params });
      set({ receivedRequests: response.data.data, loading: false });
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch received requests';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Fetch single request
  fetchRequest: async (requestId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get(`/requests/${requestId}`);
      set({ currentRequest: response.data.data, loading: false });
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch request';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Create a new request
  createRequest: async (requestData) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/requests', requestData);

      // Add to sent requests
      set((state) => ({
        sentRequests: [response.data.data, ...state.sentRequests],
        loading: false
      }));

      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create request';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Accept a request
  acceptRequest: async (requestId, responseMessage = '') => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/requests/${requestId}/accept`, { responseMessage });

      // Update in received requests
      set((state) => ({
        receivedRequests: state.receivedRequests.map((req) =>
          req._id === requestId ? response.data.data : req
        ),
        currentRequest: state.currentRequest?._id === requestId ? response.data.data : state.currentRequest,
        loading: false
      }));

      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to accept request';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Reject a request
  rejectRequest: async (requestId, responseMessage = '') => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/requests/${requestId}/reject`, { responseMessage });

      // Update in received requests
      set((state) => ({
        receivedRequests: state.receivedRequests.map((req) =>
          req._id === requestId ? response.data.data : req
        ),
        currentRequest: state.currentRequest?._id === requestId ? response.data.data : state.currentRequest,
        loading: false
      }));

      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to reject request';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Complete a request
  completeRequest: async (requestId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/requests/${requestId}/complete`);

      // Update in both sent and received requests
      set((state) => ({
        sentRequests: state.sentRequests.map((req) =>
          req._id === requestId ? response.data.data : req
        ),
        receivedRequests: state.receivedRequests.map((req) =>
          req._id === requestId ? response.data.data : req
        ),
        currentRequest: state.currentRequest?._id === requestId ? response.data.data : state.currentRequest,
        loading: false
      }));

      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to complete request';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Cancel a request
  cancelRequest: async (requestId) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put(`/requests/${requestId}/cancel`);

      // Update in sent requests
      set((state) => ({
        sentRequests: state.sentRequests.map((req) =>
          req._id === requestId ? response.data.data : req
        ),
        currentRequest: state.currentRequest?._id === requestId ? response.data.data : state.currentRequest,
        loading: false
      }));

      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to cancel request';
      set({ error: message, loading: false });
      throw error;
    }
  },

  // Clear error
  clearError: () => set({ error: null }),

  // Clear current request
  clearCurrentRequest: () => set({ currentRequest: null })
}));

export default useRequestStore;
