import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { AuthContext } from '../hooks/useAuth';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  });

  const login = useCallback((authData) => {
    if (!authData?.token || !authData?.user) {
      throw new Error('Invalid login response');
    }

    localStorage.setItem('token', authData.token);
    localStorage.setItem('user', JSON.stringify(authData.user));

    setToken(authData.token);
    setUser(authData.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshAuth = useCallback(() => {
    const storedToken = localStorage.getItem('token');

    let storedUser = null;

    try {
      storedUser = JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      localStorage.removeItem('user');
    }

    if (!storedToken || !storedUser) {
      logout();
      return;
    }

    setToken(storedToken);
    setUser(storedUser);
  }, [logout]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === 'token' || event.key === 'user') {
        refreshAuth();
      }
    };

    window.addEventListener('storage', handleStorage);

    return () => window.removeEventListener('storage', handleStorage);
  }, [refreshAuth]);

  useLayoutEffect(() => {
    const handleUnauthorized = () => logout();

    window.addEventListener('stocksquare:unauthorized', handleUnauthorized);

    return () =>
      window.removeEventListener('stocksquare:unauthorized', handleUnauthorized);
  }, [logout]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      isStaff: user?.role === 'staff',
      login,
      logout,
      refreshAuth,
    }),
    [token, user, login, logout, refreshAuth]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
