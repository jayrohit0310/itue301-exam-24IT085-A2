import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

function readStoredCustomer() {
  try {
    return JSON.parse(localStorage.getItem('swiftparcel.customer') || 'null');
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(readStoredCustomer);
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel.token'));
  const role = customer?.role || null;

  const login = useCallback(({ customer: signedInCustomer, token: accessToken }) => {
    localStorage.setItem('swiftparcel.customer', JSON.stringify(signedInCustomer));
    localStorage.setItem('swiftparcel.token', accessToken);
    setCustomer(signedInCustomer);
    setToken(accessToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('swiftparcel.customer');
    localStorage.removeItem('swiftparcel.token');
    setCustomer(null);
    setToken(null);
  }, []);

  const value = useMemo(() => ({ customer, token, role, login, logout }), [customer, token, role, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
