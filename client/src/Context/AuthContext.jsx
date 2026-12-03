import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../Service/Api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authStatus, setAuthStatus] = useState("loading");
  const [authError, setAuthError] = useState(null);

  // Mengambil data pengguna dari sesi backend.
  const fetchUser = useCallback(async () => {
    setAuthError(null);

    try {
      const response = await api.get("/auth/me");
      const authenticatedUser = response.data.data.user;

      setUser(authenticatedUser);
      setAuthStatus("authenticated");

      return authenticatedUser;
    } catch (error) {
      if (error.response?.status === 401) {
        setUser(null);
        setAuthStatus("unauthenticated");
        return null;
      }

      setAuthStatus("error");
      setAuthError(
        error.response?.data?.message || "Tidak dapat menghubungi server.",
      );

      throw error;
    }
  }, []);

  // Login menggunakan email dan password.
  // Endpoint backend akan kita buat pada tahap berikutnya.
  const login = useCallback(async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const authenticatedUser = response.data.data.user;

    setUser(authenticatedUser);
    setAuthStatus("authenticated");
    setAuthError(null);

    return authenticatedUser;
  }, []);

  // Login menggunakan Google.
  const loginWithGoogle = useCallback(async (idToken) => {
    const response = await api.post("/auth/google", { idToken });
    const authenticatedUser = response.data.data.user;

    setUser(authenticatedUser);
    setAuthStatus("authenticated");
    setAuthError(null);

    return response.data.data;
  }, []);

  // Logout melalui backend.
  // Endpoint logout akan kita buat pada tahap berikutnya.
  const logout = useCallback(async () => {
    await api.post("/auth/logout");

    setUser(null);
    setAuthStatus("unauthenticated");
    setAuthError(null);
  }, []);

  // Memeriksa sesi ketika aplikasi pertama kali dibuka.
  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        await fetchUser();
      } catch {
        // Status error sudah ditangani oleh fetchUser.
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      mounted = false;
    };
  }, [fetchUser]);

  const value = {
    user,
    loading,
    authStatus,
    authError,
    isAuthenticated: authStatus === "authenticated",

    login,
    loginWithGoogle,
    logout,

    fetchUser,
    refreshUser: fetchUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }

  return context;
}
