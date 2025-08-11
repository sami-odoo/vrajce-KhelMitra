// Authentication utilities for QuickCourt

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'player' | 'owner';
  email: string;
}

// Get current user from localStorage
export const getCurrentUser = (): User | null => {
  try {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  } catch {
    return null;
  }
};

// Get session token from localStorage
export const getSessionToken = (): string | null => {
  return localStorage.getItem('sessionToken');
};

// Check if user is logged in
export const isLoggedIn = (): boolean => {
  return !!(getCurrentUser() && getSessionToken());
};

// Check if user has specific role
export const hasRole = (role: string): boolean => {
  const user = getCurrentUser();
  return user?.role === role || user?.role === 'admin';
};

// Logout user
export const logout = async (): Promise<void> => {
  const sessionToken = getSessionToken();
  
  if (sessionToken) {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${sessionToken}`
        }
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  }
  
  // Clear local storage
  localStorage.removeItem('user');
  localStorage.removeItem('sessionToken');
  
  // Redirect to login
  window.location.href = '/login';
};

// Validate current session
export const validateSession = async (): Promise<boolean> => {
  const sessionToken = getSessionToken();
  
  if (!sessionToken) {
    return false;
  }
  
  try {
    const response = await fetch('/api/validate-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${sessionToken}`
      }
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Update user data in localStorage
      localStorage.setItem('user', JSON.stringify(data.user));
      return true;
    } else {
      // Session invalid, clear storage
      localStorage.removeItem('user');
      localStorage.removeItem('sessionToken');
      return false;
    }
  } catch (error) {
    console.error('Session validation error:', error);
    return false;
  }
};

// Protected fetch wrapper that includes authentication
export const authenticatedFetch = async (url: string, options: RequestInit = {}): Promise<Response> => {
  const sessionToken = getSessionToken();
  
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  
  if (sessionToken) {
    headers['Authorization'] = `Bearer ${sessionToken}`;
  }
  
  const response = await fetch(url, {
    ...options,
    headers,
  });
  
  // If unauthorized, redirect to login
  if (response.status === 401) {
    logout();
  }
  
  return response;
};

// Role-based redirect after login
export const redirectAfterLogin = (userRole: string): void => {
  const redirectMap = {
    admin: "/admin-dashboard",
    player: "/",
    owner: "/owner-dashboard",
  };
  
  const redirectUrl = redirectMap[userRole as keyof typeof redirectMap] || "/";
  window.location.href = redirectUrl;
};