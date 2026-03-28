import { API_AUTH_URL } from './api';

export const authService = {
  register: async (userData: any) => {
    console.log(`[AuthService] Registering to: ${API_AUTH_URL}/register`);
    console.log(`[AuthService] Payload:`, userData);
    
    try {
      const response = await fetch(`${API_AUTH_URL}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });
      
      const data = await response.json();
      return { ok: response.ok, data };
    } catch (error: any) {
      console.error('[AuthService] Register error:', error);
      throw error;
    }
  },

  login: async (credentials: any) => {
    console.log(`[AuthService] Logging in to: ${API_AUTH_URL}/login`);
    
    try {
      const response = await fetch(`${API_AUTH_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });
      
      const data = await response.json();
      return { ok: response.ok, data };
    } catch (error: any) {
      console.error('[AuthService] Login error:', error);
      throw error;
    }
  },

  me: async () => {
    try {
      const response = await fetch(`${API_AUTH_URL}/me`, {
        method: 'GET',
        credentials: 'include',
      });
      const data = await response.json();
      return { ok: response.ok, data };
    } catch (error: any) {
      console.error('[AuthService] Session check error:', error);
      throw error;
    }
  }
};
