import React, { createContext, useContext, useState, useEffect } from "react";
import api from "@/services/api";

interface User {
  id: string;
  firstName: string;
  lastName: string;
  firstNameTh?: string;
  lastNameTh?: string;
  email: string;
  role: "HR_ADMIN" | "EMPLOYEE" | "MANAGER" | "CEO";
  department?: {
    id: number;
    name: string;
    nameTh: string;
  } | null;
  position?: {
    id: number;
    name: string;
    nameTh: string;
  } | null;
  profileImage?: string | null;
  companyName?: string;
  employeeId?: string;
  phone?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("tako_token");
      if (storedToken) {
        setToken(storedToken);
        try {
          const response = await api.get('/auth/me');
          setUser(response.data);
        } catch (error) {
          console.error("Failed to fetch user:", error);
          localStorage.removeItem("tako_token");
          setToken(null);
        }
      }
      setIsLoading(false);
    };

    initAuth();
  }, []);

  // เมื่อ refresh token ใช้ไม่ได้ interceptor จะยิง event นี้ เพื่อให้ UI กลับไปหน้า login
  useEffect(() => {
    const handleForcedLogout = () => {
      setUser(null);
      setToken(null);
    };
    window.addEventListener("auth:logout", handleForcedLogout);
    return () => window.removeEventListener("auth:logout", handleForcedLogout);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: newToken, user: newUser } = response.data;

      // Check for restricted roles - HR_ADMIN, CEO, MANAGER can login to Web App
      if (newUser.role !== "HR_ADMIN" && newUser.role !== "CEO" && newUser.role !== "MANAGER") {
        throw new Error("ACCESS_DENIED");
      }

      setToken(newToken);
      setUser(newUser);
      localStorage.setItem("tako_token", newToken);
      if (response.data.refreshToken) {
        localStorage.setItem("tako_refresh_token", response.data.refreshToken);
      }
      return true;
    } catch (error: any) {
      // Check if backend rejected due to role restriction
      if (
        error.response?.data?.code === "ACCESS_DENIED" ||
        error.response?.data?.code === "ACCESS_DENIED_EMPLOYEE" ||
        error.message === "ACCESS_DENIED" ||
        error.message === "ACCESS_DENIED_EMPLOYEE"
      ) {
        throw error;
      }
      console.error("Login failed:", error);
      return false;
    }
  };

  const logout = () => {
    const refreshToken = localStorage.getItem("tako_refresh_token");
    if (refreshToken) {
      // เพิกถอนฝั่ง server แบบ fire-and-forget
      api.post('/auth/logout', { refreshToken }).catch(() => undefined);
    }
    setUser(null);
    setToken(null);
    localStorage.removeItem("tako_token");
    localStorage.removeItem("tako_refresh_token");
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
