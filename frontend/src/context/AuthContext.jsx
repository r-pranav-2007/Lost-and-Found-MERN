import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { LOGOUT_EVENT, TOKEN_KEY, USER_KEY } from '../api/axios';

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY)) || null;
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(readStoredUser);
  const [loading, setLoading] = useState(true);

  const saveSession = useCallback((newToken, newUser) => {
    if (newToken) {
      localStorage.setItem(TOKEN_KEY, newToken);
      setToken(newToken);
    }
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Validate the stored token on app start
  useEffect(() => {
    let cancelled = false;
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/me');
        if (!cancelled) saveSession(null, data.user);
      } catch {
        if (!cancelled) logout();
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadUser();
    return () => {
      cancelled = true;
    };
    // Runs once on mount; later token changes come from login/register
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The axios interceptor fires this event when the server answers 401
  useEffect(() => {
    window.addEventListener(LOGOUT_EVENT, logout);
    return () => window.removeEventListener(LOGOUT_EVENT, logout);
  }, [logout]);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post('/auth/login', { email, password });
      saveSession(data.token, data.user);
      return data.user;
    },
    [saveSession]
  );

  const register = useCallback(
    async (formData) => {
      const { data } = await api.post('/auth/register', formData);
      saveSession(data.token, data.user);
      return data.user;
    },
    [saveSession]
  );

  /**
   * Updates the profile. Pass a plain object of fields; include `avatar` (a File)
   * to upload a new profile picture — it is sent as multipart/form-data.
   */
  const updateProfile = useCallback(
    async (fields) => {
      let payload = fields;
      if (fields.avatar instanceof File) {
        payload = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          if (value !== undefined && value !== null) payload.append(key, value);
        });
      }
      const { data } = await api.put('/auth/profile', payload);
      saveSession(null, data.user);
      return data.user;
    },
    [saveSession]
  );

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      updateProfile,
    }),
    [user, token, loading, login, register, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
