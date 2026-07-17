import type { User } from './types';

const USER_KEY = 'vetguard_user';
const TOKEN_KEY = 'vetguard_token';

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const saved = localStorage.getItem(USER_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved) as User;
  } catch {
    clearSession();
    return null;
  }
}

export function saveSession(user: User, token?: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  if (token) localStorage.setItem(TOKEN_KEY, token);
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
