import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import apiClient from "services/apiClient";

const tokenStorageKey = process.env.REACT_APP_AUTH_TOKEN_KEY || "authToken";
const userStorageKey = process.env.REACT_APP_AUTH_USER_KEY || "authUser";

const AuthContext = createContext({
  isAuthenticated: false,
  isInitializing: true,
  user: null,
  login: async () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  const clearAuth = useCallback(() => {
    localStorage.removeItem(tokenStorageKey);
    localStorage.removeItem(userStorageKey);
    setToken(null);
    setUser(null);
  }, []);

  const persistAuth = useCallback((nextToken, nextUser) => {
    localStorage.setItem(tokenStorageKey, nextToken);
    if (nextUser) {
      localStorage.setItem(userStorageKey, JSON.stringify(nextUser));
    } else {
      localStorage.removeItem(userStorageKey);
    }
    setToken(nextToken);
    setUser(nextUser || null);
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem(tokenStorageKey);
    const storedUser = localStorage.getItem(userStorageKey);

    if (storedToken) {
      setToken(storedToken);
    }

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        localStorage.removeItem(userStorageKey);
      }
    }

    setIsInitializing(false);
  }, []);

  useEffect(() => {
    const responseInterceptor = apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error?.response?.status === 401) {
          clearAuth();
        }
        return Promise.reject(error);
      }
    );

    return () => {
      apiClient.interceptors.response.eject(responseInterceptor);
    };
  }, [clearAuth]);

  const login = useCallback(
    async (email, password) => {
      const response = await apiClient.post("/api/auth/login", {
        email,
        password,
      });
      const nextToken = response?.data?.access_token;
      const nextUser = response?.data?.user ?? null;

      if (!nextToken) {
        throw new Error("No se recibió un access_token del servidor.");
      }

      persistAuth(nextToken, nextUser);
      return response.data;
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    clearAuth();
  }, [clearAuth]);

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      isInitializing,
      user,
      login,
      logout,
    }),
    [token, isInitializing, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
