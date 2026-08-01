"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User as FirebaseUser,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, firestore } from "@/lib/firebase/config";
import { Collections } from "@/lib/firebase/collections";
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
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchUserProfile(firebaseUser: FirebaseUser): Promise<SessionUser | null> {
  try {
    const userDoc = await getDoc(doc(firestore, Collections.USERS, firebaseUser.uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return {
        id: firebaseUser.uid,
        email: data.email || firebaseUser.email || "",
        name: data.name || firebaseUser.displayName || "",
        role: (data.role as UserRole) || "STUDENT",
        avatarUrl: data.avatarUrl || null,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Sync the Firebase ID token to an HTTP-only cookie via server API.
 */
async function syncTokenToCookie(firebaseUser: FirebaseUser | null) {
  if (firebaseUser) {
    const idToken = await firebaseUser.getIdToken();
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
  } else {
    await fetch("/api/auth/session", { method: "DELETE" });
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    const firebaseUser = auth.currentUser;
    if (firebaseUser) {
      const profile = await fetchUserProfile(firebaseUser);
      setUser(profile);
    } else {
      setUser(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const profile = await fetchUserProfile(firebaseUser);
        setUser(profile);
        // Sync token to cookie for server-side auth
        await syncTokenToCookie(firebaseUser);
      } else {
        setUser(null);
        await syncTokenToCookie(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const profile = await fetchUserProfile(credential.user);
      setUser(profile);
      await syncTokenToCookie(credential.user);
      return { success: true };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Login failed";
      return { success: false, error: message };
    }
  };

  const register = async (
    email: string,
    password: string,
    name: string,
    role: UserRole,
  ) => {
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = credential.user.uid;

      // Create user profile in Firestore
      await setDoc(doc(firestore, Collections.USERS, uid), {
        email: email.toLowerCase().trim(),
        name,
        role,
        avatarUrl: null,
        headline: "",
        program: "",
        year: "",
        linkedIn: "",
        github: "",
        resumeUrl: "",
        skills: [],
        projects: [],
        startupInterests: [],
        savedStartupSlugs: [],
        createdAt: new Date().toISOString(),
      });

      const profile: SessionUser = {
        id: uid,
        email,
        name,
        role,
        avatarUrl: null,
      };
      setUser(profile);
      await syncTokenToCookie(credential.user);
      return { success: true };
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Registration failed";
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
    await syncTokenToCookie(null);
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
