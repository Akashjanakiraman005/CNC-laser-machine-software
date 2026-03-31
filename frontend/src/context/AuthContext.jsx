import { createContext, useContext, useMemo, useState } from "react";
import { loginUser, logoutSession, registerUser } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const login = async (name, password) => {
    const appUser = await loginUser(name, password);
    setUser(appUser);
  };

  const register = async (name, password, email) => {
    const appUser = await registerUser(name, password, email);
    setUser(appUser);
  };

  const logout = async () => {
    await logoutSession();
    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user)
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
