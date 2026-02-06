import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [xpInfo, setXpInfo] = useState({ xp: 0, level: 1, xpForNext: 100 });

  // ─── Load user on mount ──────────────────────────────
  useEffect(() => {
    const loadUser = async () => {
      const tokens = JSON.parse(
        localStorage.getItem("neuroflow_tokens") || "{}",
      );
      if (!tokens.access) {
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/auth/me");
        setUser(data.data.user);
        setXpInfo({
          xp: data.data.user.xp,
          level: data.data.user.level,
          xpForNext: data.data.xpForNextLevel,
        });
      } catch (error) {
        localStorage.removeItem("neuroflow_tokens");
        localStorage.removeItem("neuroflow_user");
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // ─── Register ─────────────────────────────────────────
  const register = async (email, username, password, display_name) => {
    const { data } = await api.post("/auth/register", {
      email,
      username,
      password,
      display_name,
    });
    localStorage.setItem("neuroflow_tokens", JSON.stringify(data.data.tokens));
    setUser(data.data.user);
    setXpInfo({
      xp: data.data.user.xp,
      level: data.data.user.level,
      xpForNext: 100,
    });
    toast.success("Welcome to NeuroFlow! 🚀");
    return data.data;
  };

  // ─── Login ────────────────────────────────────────────
  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    localStorage.setItem("neuroflow_tokens", JSON.stringify(data.data.tokens));
    setUser(data.data.user);
    setXpInfo({
      xp: data.data.user.xp,
      level: data.data.user.level,
      xpForNext: Math.floor(100 * Math.pow(1.5, data.data.user.level - 1)),
    });
    toast.success(
      `Welcome back, ${data.data.user.display_name || data.data.user.username}! 👋`,
    );
    return data.data;
  };

  // ─── Logout ───────────────────────────────────────────
  const logout = async () => {
    try {
      const tokens = JSON.parse(
        localStorage.getItem("neuroflow_tokens") || "{}",
      );
      await api.post("/auth/logout", { refresh_token: tokens.refresh });
    } catch (e) {
      // Ignore logout errors
    } finally {
      localStorage.removeItem("neuroflow_tokens");
      localStorage.removeItem("neuroflow_user");
      setUser(null);
      toast.success("Logged out successfully");
    }
  };

  // ─── Update XP (called after actions) ─────────────────
  const updateXP = useCallback((xpData) => {
    if (xpData) {
      setXpInfo({
        xp: xpData.xp,
        level: xpData.level,
        xpForNext: xpData.xpForNext,
      });
      setUser((prev) =>
        prev ? { ...prev, xp: xpData.xp, level: xpData.level } : prev,
      );
    }
  }, []);

  // ─── Refresh user data ────────────────────────────────
  const refreshUser = async () => {
    try {
      const { data } = await api.get("/auth/me");
      setUser(data.data.user);
      setXpInfo({
        xp: data.data.user.xp,
        level: data.data.user.level,
        xpForNext: data.data.xpForNextLevel,
      });
    } catch (e) {
      // ignore
    }
  };

  const value = {
    user,
    loading,
    xpInfo,
    register,
    login,
    logout,
    updateXP,
    refreshUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
