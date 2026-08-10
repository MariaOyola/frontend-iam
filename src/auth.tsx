// Contexto de autenticación. Guarda los tokens en AsyncStorage (funciona
// igual en web -> localStorage, y en móvil -> almacenamiento nativo), y
// expone login/logout/estado de sesión a cualquier pantalla via useAuth().
import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as api from "./api";

const STORAGE_KEY = "iam_session";

type StoredSession = {
  accessToken: string;
  refreshToken: string;
  user: api.UserSummary;
};

type AuthContextValue = {
  isLoading: boolean;
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: api.UserSummary | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasFeature: (featureCode: string) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [session, setSession] = useState<StoredSession | null>(null);

  // Al abrir la app, intenta recuperar la sesión guardada.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const stored: StoredSession = JSON.parse(raw);
          setSession(stored);
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function persist(next: StoredSession | null) {
    setSession(next);
    if (next) {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } else {
      await AsyncStorage.removeItem(STORAGE_KEY);
    }
  }

  async function login(email: string, password: string) {
    const result = await api.login(email, password);
    await persist({
      accessToken: result.access_token,
      refreshToken: result.refresh_token,
      user: result.user,
    });
  }

  async function logout() {
    if (session?.refreshToken) {
      try {
        await api.logout(session.refreshToken);
      } catch {
        // best-effort: aunque falle en el backend, cerramos sesión localmente
      }
    }
    await persist(null);
  }

  function hasFeature(featureCode: string) {
    return !!session?.user.features.some((f) => f.startsWith(featureCode));
  }

  const value: AuthContextValue = {
    isLoading,
    isAuthenticated: !!session,
    accessToken: session?.accessToken ?? null,
    refreshToken: session?.refreshToken ?? null,
    user: session?.user ?? null,
    login,
    logout,
    hasFeature,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
