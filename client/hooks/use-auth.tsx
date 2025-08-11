import { useState, useEffect } from 'react';
import { getCurrentUser, getSessionToken, validateSession, logout, User } from '../lib/auth';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const currentUser = getCurrentUser();
      const sessionToken = getSessionToken();

      if (currentUser && sessionToken) {
        // Validate session with server
        const isValid = await validateSession();
        
        if (isValid) {
          setUser(getCurrentUser()); // Get updated user data
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } else {
        setUser(null);
        setIsAuthenticated(false);
      }
      
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  return {
    user,
    isLoading,
    isAuthenticated,
    logout: handleLogout,
    hasRole: (role: string) => user?.role === role || user?.role === 'admin',
  };
};