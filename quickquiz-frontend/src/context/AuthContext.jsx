import { createContext, useContext, useState } from 'react';
import axiosInstance from '../utils/axiosInstance';
import { isDemoMode, setDemoMode } from '../demo/demoStore';

const AuthContext = createContext(null);

const resolveInitialUser = () => {
  const token = localStorage.getItem('token');
  if (isDemoMode()) {
    setDemoMode(true);
    if (!token) localStorage.setItem('token', 'quickquiz-demo-token');
    return { username: '演示学习者', token: 'quickquiz-demo-token', isDemo: true };
  }
  if (token) {
    return { username: localStorage.getItem('quickquiz_username') || '学习者', token, isDemo: false };
  }
  return null;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(resolveInitialUser);

  const login = async (username, password) => {
    setDemoMode(false);
    const response = await axiosInstance.post('/auth/login', { username, password });
    const { token } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('quickquiz_username', username);
    setUser({ username, token, isDemo: false });
    return true;
  };

  const register = async (username, password) => {
    setDemoMode(false);
    const response = await axiosInstance.post('/auth/register', { username, password });
    const { token } = response.data;
    localStorage.setItem('token', token);
    localStorage.setItem('quickquiz_username', username);
    setUser({ username, token, isDemo: false });
    return true;
  };

  const enterDemoMode = () => {
    setDemoMode(true);
    localStorage.setItem('token', 'quickquiz-demo-token');
    setUser({ username: '演示学习者', token: 'quickquiz-demo-token', isDemo: true });
    return true;
  };

  const logout = () => {
    setDemoMode(false);
    localStorage.removeItem('token');
    localStorage.removeItem('quickquiz_username');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, enterDemoMode, logout, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
