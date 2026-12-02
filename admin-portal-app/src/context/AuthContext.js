import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api, { AUTH_TOKEN_KEY, PORTAL_USER_KEY } from '../services/api';

const AuthContext = createContext(null);

const LEVEL_ROLE_MAP = {
  0: 'super_admin',
  1: 'temple_admin',
  2: 'category_admin',
  3: 'center_incharge',
  4: 'devotee',
};

const normalizeUser = (user) => {
  const level = Number(user.level ?? 0);
  return {
    ...user,
    role: user.role?.toLowerCase() || LEVEL_ROLE_MAP[level] || 'devotee',
    level,
    roleTitle: user.roleTitle || `Level ${level} Administrator`,
    spiritualName: user.spiritualName || user.materialName || user.username || 'Devotee',
    temple: level === 0 ? 'Super Admin' : user.temple || user.templeId?.name || '',
    location: level === 0 ? 'All India' : user.location || user.locationId?.name || '',
  };
};

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const restoreSession = async () => {
      try {
        const [savedUser, token] = await Promise.all([
          AsyncStorage.getItem(PORTAL_USER_KEY),
          AsyncStorage.getItem(AUTH_TOKEN_KEY),
        ]);

        if (savedUser && token && isMounted) {
          const parsed = JSON.parse(savedUser);
          setCurrentUser(normalizeUser(parsed));
        }
      } catch (e) {
        // Clear corrupted state on restore failure
      } finally {
        if (isMounted) {
          setIsBootstrapping(false);
        }
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = async ({ usernameOrEmail, password }) => {
    try {
      const response = await api.post('/auth/login', {
        usernameOrEmail: usernameOrEmail?.trim(),
        password,
      });

      if (response.data?.success) {
        const { user, token } = response.data.data;
        const normalized = normalizeUser(user);

        if (token) {
          await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
        }
        await AsyncStorage.setItem(PORTAL_USER_KEY, JSON.stringify(normalized));
        setCurrentUser(normalized);

        return { success: true, user: normalized, token };
      }

      return {
        success: false,
        message: response.data?.message || 'Login failed. Please verify credentials.',
      };
    } catch (err) {
      return {
        success: false,
        message: err.extractedMessage || 'Invalid credentials or unable to reach backend server.',
      };
    }
  };

  const logout = async () => {
    await Promise.all([
      AsyncStorage.removeItem(AUTH_TOKEN_KEY),
      AsyncStorage.removeItem(PORTAL_USER_KEY),
    ]);
    setCurrentUser(null);
  };

  const updateCurrentUser = async (partial) => {
    setCurrentUser((prev) => {
      if (!prev) return prev;
      const next = normalizeUser({ ...prev, ...partial });
      AsyncStorage.setItem(PORTAL_USER_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  return (
    <AuthContext.Provider value={{ currentUser, isBootstrapping, login, logout, updateCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
