import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('iskcon_portal_user');
    const token = localStorage.getItem('iskcon_auth_token') || localStorage.getItem('token');
    // Only restore session if both user profile and auth token exist!
    if (saved && token) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.level === 0) {
          if (parsed.temple === 'ISKCON Delhi (Glory of India)' || parsed.temple === 'Pan-India Headquarters' || !parsed.temple) {
            parsed.temple = 'Super Admin';
          }
          if (parsed.location === 'Delhi NCR' || parsed.location === 'National ISKCON Directorate' || !parsed.location) {
            parsed.location = 'All India';
          }
        }
        return parsed;
      } catch (e) {
        return null;
      }
    }
    // Default is null -> unauthenticated, will navigate to Login Page!
    return null;
  });

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('iskcon_portal_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('iskcon_portal_user');
    }
  }, [currentUser]);

  /**
   * Dynamic credentials login via Backend API
   * @param {{ usernameOrEmail: string, password: string }} credentials
   */
  const login = async (credentials) => {
    try {
      const response = await api.post(
        '/auth/login',
        {
          usernameOrEmail: credentials.usernameOrEmail?.trim(),
          password: credentials.password
        },
        {
          loadingMessage: 'Authenticating with Central Sankirtan Registry...'
        }
      );

      if (response.data && response.data.success) {
        const { user, token } = response.data.data;
        if (token) {
          localStorage.setItem('iskcon_auth_token', token);
          localStorage.setItem('token', token);
        }

        // Level to role mapping
        const levelMap = {
          0: 'super_admin',
          1: 'temple_admin',
          2: 'category_admin',
          3: 'center_incharge',
          4: 'devotee'
        };

        const normalizedUser = {
          ...user,
          role: user.role?.toLowerCase() || levelMap[user.level] || 'devotee',
          level: user.level ?? 0,
          roleTitle: user.roleTitle || `Level ${user.level} Administrator`,
          spiritualName: user.spiritualName || user.materialName,
          temple: user.level === 0 ? 'Super Admin' : (user.temple || user.templeId?.name || ''),
          location: user.level === 0 ? 'All India' : (user.location || user.locationId?.name || ''),
          avatar:
            user.avatar ||
            'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&q=80&w=256'
        };

        setCurrentUser(normalizedUser);
        localStorage.setItem('iskcon_portal_user', JSON.stringify(normalizedUser));
        return { success: true, user: normalizedUser, token };
      } else {
        return {
          success: false,
          message: response.data?.message || 'Login failed. Please verify credentials.'
        };
      }
    } catch (err) {
      console.warn('Backend server response:', err.extractedMessage || err.message);
      return {
        success: false,
        message: err.extractedMessage || err.response?.data?.message || err.message || 'Invalid credentials or unable to reach backend server.'
      };
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('iskcon_portal_user');
    localStorage.removeItem('iskcon_auth_token');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
