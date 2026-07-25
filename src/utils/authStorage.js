const AUTH_USER_KEY = 'mini-logistic-hub:user';

export const getStoredUser = () => {
  const storedUser = sessionStorage.getItem(AUTH_USER_KEY);

  if (!storedUser) {
    return null;
  }

  try {
    return JSON.parse(storedUser);
  } catch {
    sessionStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
};

export const storeUser = (user) => {
  sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
};

export const removeStoredUser = () => {
  sessionStorage.removeItem(AUTH_USER_KEY);
};
