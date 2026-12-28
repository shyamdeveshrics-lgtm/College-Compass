import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type { ReactNode } from 'react';
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
  setUnauthorizedHandler,
} from '../lib/api';
import type { ApiResponse, AuthUser, UserRole } from '../types/models';

interface LoginPayload {
  username: string;
  password: string;
  role: UserRole;
  rememberMe: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoading: boolean;
  logoutNotice: boolean;
  clearLogoutNotice: () => void;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  logout: (showNotice?: boolean) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [logoutNotice, setLogoutNotice] = useState(false);

  const logout = useCallback((showNotice = true) => {
    clearStoredToken();
    setUser(null);
    setLogoutNotice(showNotice);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiRequest<ApiResponse<AuthUser>>('/auth/me');
      setUser(response.data);
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearStoredToken();
      setUser(null);
    });
    const timer = window.setTimeout(() => {
      void refreshUser();
    }, 0);
    return () => {
      window.clearTimeout(timer);
      setUnauthorizedHandler(null);
    };
  }, [refreshUser]);

  const login = useCallback(async (payload: LoginPayload) => {
    const response = await apiRequest<
      ApiResponse<{ token: string; user: AuthUser }>
    >('/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: {
        username: payload.username,
        password: payload.password,
        role: payload.role,
        rememberMe: payload.rememberMe,
      },
    });

    setStoredToken(response.data.token, payload.rememberMe);
    setUser(response.data.user);
    setLogoutNotice(false);
    return response.data.user;
  }, []);

  const clearLogoutNotice = useCallback(() => {
    setLogoutNotice(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        logoutNotice,
        clearLogoutNotice,
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
