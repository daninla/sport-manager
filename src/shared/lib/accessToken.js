const ACCESS_TOKEN_EVENT = 'access-token-changed';

export const getAccessToken = () => localStorage.getItem('accessToken');

export const setAccessToken = (token) => {
  localStorage.setItem('accessToken', token);
  window.dispatchEvent(new Event(ACCESS_TOKEN_EVENT));
};

export const removeAccessToken = () => {
  localStorage.removeItem('accessToken');
  window.dispatchEvent(new Event(ACCESS_TOKEN_EVENT));
};

export const subscribeToAccessToken = (callback) => {
  window.addEventListener(ACCESS_TOKEN_EVENT, callback);
  window.addEventListener('storage', callback);

  return () => {
    window.removeEventListener(ACCESS_TOKEN_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
};