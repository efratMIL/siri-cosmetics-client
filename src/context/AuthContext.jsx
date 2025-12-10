import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(() => {
    try {
      const raw = localStorage.getItem("user");
      if (!raw) return null;
      const userData = JSON.parse(raw);
      // Ensure admin field is set based on email
      return {
        ...userData,
        admin: userData.email === 'yokheved.rose@gmail.com'
      };
    } catch (e) {
      return null;
    }
  });

  const [token, setTokenState] = useState(() => {
    try {
      return localStorage.getItem("token") || null;
    } catch (e) {
      return null;
    }
  });

  const setUser = (newUser, newToken) => {
    // Add admin field based on email
    const userWithAdmin = newUser ? {
      ...newUser,
      admin: newUser.email === 'yokheved.rose@gmail.com'
    } : null;

    setUserState(userWithAdmin);
    if (userWithAdmin) localStorage.setItem("user", JSON.stringify(userWithAdmin));
    else localStorage.removeItem("user");

    if (newToken) {
      setTokenState(newToken);
      localStorage.setItem("token", newToken);
    } else {
      setTokenState(null);
      localStorage.removeItem("token");
    }
  };

  const logout = () => {
    setUserState(null);
    setTokenState(null);
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    } catch (e) {}
  };

  return (
    <AuthContext.Provider value={{ user, token, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
