// Global state management with Zustand

import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from '../services/api.service';
import { User, Profile } from '../types';

interface AppState {
  // Auth
  isAuthenticated: boolean;
  user: User | null;
  profiles: Profile[];
  currentProfile: Profile | null;
  token: string | null;

  // Loading states
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    name?: string;
    birthYear?: number;
    isCaregiver?: boolean;
  }) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  setCurrentProfile: (profile: Profile) => void;
  refreshProfiles: () => Promise<void>;
  clearError: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  isAuthenticated: false,
  user: null,
  profiles: [],
  currentProfile: null,
  token: null,
  isLoading: false,
  error: null,

  // Login
  login: async (email: string, password: string) => {
    try {
      set({ isLoading: true, error: null });

      const result = await api.login({ email, password });

      // Save token
      await SecureStore.setItemAsync('token', result.token);
      api.setToken(result.token);

      set({
        isAuthenticated: true,
        user: result.user,
        profiles: result.profiles,
        currentProfile: result.profiles[0] || null,
        token: result.token,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Login failed',
      });
      throw error;
    }
  },

  // Register
  register: async (data) => {
    try {
      set({ isLoading: true, error: null });

      const result = await api.register(data);

      // Save token
      await SecureStore.setItemAsync('token', result.token);
      api.setToken(result.token);

      set({
        isAuthenticated: true,
        user: result.user,
        profiles: [result.profile],
        currentProfile: result.profile,
        token: result.token,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        isLoading: false,
        error: error.message || 'Registration failed',
      });
      throw error;
    }
  },

  // Logout
  logout: async () => {
    await SecureStore.deleteItemAsync('token');
    api.setToken(null);

    set({
      isAuthenticated: false,
      user: null,
      profiles: [],
      currentProfile: null,
      token: null,
    });
  },

  // Load user (on app start)
  loadUser: async () => {
    try {
      const token = await SecureStore.getItemAsync('token');

      if (!token) {
        return;
      }

      api.setToken(token);

      const result = await api.getMe();

      set({
        isAuthenticated: true,
        user: result.user,
        profiles: result.profiles,
        currentProfile: result.profiles[0] || null,
        token,
      });
    } catch (error) {
      console.error('Failed to load user:', error);
      // Clear invalid token
      await SecureStore.deleteItemAsync('token');
      api.setToken(null);
    }
  },

  // Set current profile
  setCurrentProfile: (profile: Profile) => {
    set({ currentProfile: profile });
  },

  // Refresh profiles
  refreshProfiles: async () => {
    try {
      const profiles = await api.getProfiles();
      set({ profiles });
    } catch (error) {
      console.error('Failed to refresh profiles:', error);
    }
  },

  // Clear error
  clearError: () => {
    set({ error: null });
  },
}));
