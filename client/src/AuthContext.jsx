import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still loading
  const [config, setConfig] = useState({ name: { en: "HEAT Cybersecurity CTF", bn: "HEAT সাইবার নিরাপত্তা সিটিএফ" } });

  useEffect(() => {
    api("/auth/me").then((d) => setUser(d.user)).catch(() => setUser(null));
    api("/config").then(setConfig).catch(() => {});
  }, []);

  const login = useCallback(async (username, password) => {
    const d = await api("/auth/login", { method: "POST", body: { username, password } });
    setUser(d.user);
    return d.user;
  }, []);

  const logout = useCallback(async () => {
    await api("/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
  }, []);

  return <AuthContext.Provider value={{ user, setUser, config, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
