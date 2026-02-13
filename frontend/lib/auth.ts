const ACCESS_TOKEN_KEY = 'complif_access_token';
const USER_KEY = 'complif_user';

export function getAccessToken(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(ACCESS_TOKEN_KEY) ?? '';
}

export function setAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function setUser(rawUser: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_KEY, rawUser);
}

export function getUser(): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(USER_KEY) ?? '';
}

export function clearUser(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(USER_KEY);
}
