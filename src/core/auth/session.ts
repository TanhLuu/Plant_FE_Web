import Cookies from 'js-cookie';
import { AUTH_COOKIES } from '@/core/constants';

const LIFETIME_DAYS = 7; // Same as the refresh token.

export const session = {
  getAccessToken: () => Cookies.get(AUTH_COOKIES.accessToken),
  getRefreshToken: () => Cookies.get(AUTH_COOKIES.refreshToken),

  save(tokens: { accessToken: string; refreshToken: string }) {
    const options: Cookies.CookieAttributes = {
      expires: LIFETIME_DAYS,
      sameSite: 'strict',
      secure: window.location.protocol === 'https:',
    };
    Cookies.set(AUTH_COOKIES.accessToken, tokens.accessToken, options);
    Cookies.set(AUTH_COOKIES.refreshToken, tokens.refreshToken, options);
  },

  clear() {
    Cookies.remove(AUTH_COOKIES.accessToken);
    Cookies.remove(AUTH_COOKIES.refreshToken);
  },
};
