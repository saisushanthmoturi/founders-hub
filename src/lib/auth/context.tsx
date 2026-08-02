"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { UserRole } from "./session";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatarUrl?: string | null;
}

interface AuthContextType {
  user: SessionUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    extraFields?: {
      program?: string;
      year?: string;
      company?: string;
      startupStage?: string;
      adminSecret?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Sync the custom backend JWT token to the Next.js session cookie
 */
async function syncTokenToCookie(token: string | null) {
  if (token) {
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken: token }),
    });
  } else {
    await fetch("/api/auth/session", { method: "DELETE" });
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchProfileFromBackend = async (token: string): Promise<SessionUser | null> => {
    try {
      const res = await fetch("http://localhost:5001/api/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        return {
          id: data.user.id,
          email: data.user.email,
          name: data.user.name,
          role: data.user.role as UserRole,
          avatarUrl: data.user.avatarUrl || null,
        };
      }
      return null;
    } catch (err) {
      console.warn("Backend profile fetch failed. The server might be offline:", err);
      return null;
    }
  };

  const refreshUser = async () => {
    const token = localStorage.getItem("backend_auth_token");
    if (token) {
      const profile = await fetchProfileFromBackend(token);
      setUser(profile);
    } else {
      setUser(null);
    }
  };

  // Restore user session on startup
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem("backend_auth_token");
      if (token) {
        const profile = await fetchProfileFromBackend(token);
        if (profile) {
          setUser(profile);
          await syncTokenToCookie(token);
        } else {
          // Token is invalid/expired
          localStorage.removeItem("backend_auth_token");
          setUser(null);
          await syncTokenToCookie(null);
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("http://localhost:5001/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || "Login failed" };
      }

      localStorage.setItem("backend_auth_token", data.token);
      
      const sessionUser: SessionUser = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role as UserRole,
        avatarUrl: data.user.avatarUrl || null,
      };

      setUser(sessionUser);
      await syncTokenToCookie(data.token);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: "Could not connect to the backend server. Please verify the Express app is running." 
      };
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: UserRole,
    extraFields?: {
      program?: string;
      year?: string;
      company?: string;
      startupStage?: string;
      adminSecret?: string;
    }
  ) => {
    try {
      const payload = {
        email,
        password,
        name,
        role,
        ...extraFields
      };

      const res = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        return { success: false, error: data.error || "Registration failed" };
      }

      localStorage.setItem("backend_auth_token", data.token);

      const sessionUser: SessionUser = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        role: data.user.role as UserRole,
        avatarUrl: data.user.avatarUrl || null,
      };

      setUser(sessionUser);
      await syncTokenToCookie(data.token);
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: "Could not connect to the backend server. Please verify the Express app is running." 
      };
    }
  };

  const logout = async () => {
    localStorage.removeItem("backend_auth_token");
    setUser(null);
    await syncTokenToCookie(null);
    router.push("/auth");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
