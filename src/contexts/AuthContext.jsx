import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getProfileRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../api/auth';
import { AUTH_SESSION_EXPIRED_EVENT } from '../constants/authEvents';
import { AuthContext } from './authContext';
import { getStoredUser, removeStoredUser, storeUser } from '../utils/authStorage';
import { getErrorMessage } from '../utils/getErrorMessage';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const setAuthenticatedUser = useCallback((nextUser) => {
    setUser(nextUser);
    storeUser(nextUser);
  }, []);

  const clearAuthenticatedUser = useCallback(() => {
    setUser(null);
    removeStoredUser();
  }, []);

  useEffect(() => {
    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, clearAuthenticatedUser);
    return () => {
      window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, clearAuthenticatedUser);
    };
  }, [clearAuthenticatedUser]);

  useEffect(() => {
    const refreshAuth = async () => {
      try {
        const { data } = await getProfileRequest();
        const profileUser = data.secretUserData;

        if (!profileUser?.username) {
          throw new Error('Profile response is missing the username.');
        }

        setAuthenticatedUser(profileUser);
      } catch {
        clearAuthenticatedUser();
      } finally {
        setIsLoading(false);
      }
    };

    refreshAuth();
  }, [clearAuthenticatedUser, setAuthenticatedUser]);

  const register = useCallback(async (formData) => {
    setIsLoading(true);
    setAuthError('');

    try {
      const { data } = await registerRequest(formData);
      setAuthenticatedUser(data.user);
      return data.user;
    } catch (error) {
      const message = getErrorMessage(error);
      setAuthError(message);
      throw new Error(message, { cause: error });
    } finally {
      setIsLoading(false);
    }
  }, [setAuthenticatedUser]);

  const login = useCallback(async (credentials) => {
    setIsLoading(true);
    setAuthError('');

    try {
      const { data } = await loginRequest(credentials);
      setAuthenticatedUser(data.user);
      return data.user;
    } catch (error) {
      const message = getErrorMessage(error);
      setAuthError(message);
      throw new Error(message, { cause: error });
    } finally {
      setIsLoading(false);
    }
  }, [setAuthenticatedUser]);

  const logout = useCallback(async () => {
    setIsLoading(true);
    setAuthError('');

    try {
      await logoutRequest();
      clearAuthenticatedUser();
    } catch (error) {
      const message = getErrorMessage(error);
      setAuthError(message);
      throw new Error(message, { cause: error });
    } finally {
      setIsLoading(false);
    }
  }, [clearAuthenticatedUser]);

  const value = useMemo(() => ({
    authError,
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    logout,
    register,
    user,
  }), [authError, isLoading, login, logout, register, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
