import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, tokenStore } from "../lib/api";
import type { User, UserRole } from "../types/api";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: { name: string; email: string; password: string; role: UserRole }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => tokenStore.get());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      if (!tokenStore.get()) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.me();
        setUser(response.data?.user ?? null);
      } catch {
        tokenStore.clear();
        setToken(null);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    void loadUser();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      login: async (email, password) => {
        const response = await api.login({ email, password });
        const auth = response.data;
        if (!auth) return;
        tokenStore.set(auth.token);
        setToken(auth.token);
        setUser(auth.user);
      },
      register: async (payload) => {
        const response = await api.register(payload);
        const auth = response.data;
        if (!auth) return;
        tokenStore.set(auth.token);
        setToken(auth.token);
        setUser(auth.user);
      },
      logout: () => {
        tokenStore.clear();
        setToken(null);
        setUser(null);
      }
    }),
    [isLoading, token, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

