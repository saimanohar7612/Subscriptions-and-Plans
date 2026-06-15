import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { apiRequest, clearSession, getStoredSession, saveSession } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const storedSession = getStoredSession();
  const [token, setToken] = useState(storedSession.token);
  const [user, setUser] = useState(storedSession.user);
  const [checkingSession, setCheckingSession] = useState(Boolean(storedSession.token));

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const currentUser = await apiRequest("/me", {}, token);
        setUser(currentUser);
        saveSession(token, currentUser);
      } catch {
        setToken("");
        setUser(null);
        clearSession();
      } finally {
        setCheckingSession(false);
      }
    }

    validateToken();
  }, [token]);

  async function signIn(email, password) {
    const data = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    setToken(data.accessToken);
    setUser(data.user);
    saveSession(data.accessToken, data.user);
    return data.user;
  }

  async function signUp(name, email, password) {
    const data = await apiRequest("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });
    setToken(data.accessToken);
    setUser(data.user);
    saveSession(data.accessToken, data.user);
    return data.user;
  }

  function signOut() {
    setToken("");
    setUser(null);
    clearSession();
  }

  const value = useMemo(
    () => ({ token, user, checkingSession, signIn, signUp, signOut }),
    [token, user, checkingSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
