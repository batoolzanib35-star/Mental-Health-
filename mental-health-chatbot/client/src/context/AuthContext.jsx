import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('mindease_user');
    const token  = localStorage.getItem('mindease_token');
    if (stored && token) setUser(JSON.parse(stored));
    
    // Simulate a brief loading time so the splash screen is visible
    setTimeout(() => {
      setLoading(false);
    }, 2000);
  }, []);

  const login = (userData, token) => {
    localStorage.setItem('mindease_user',  JSON.stringify(userData));
    localStorage.setItem('mindease_token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('mindease_user');
    localStorage.removeItem('mindease_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
