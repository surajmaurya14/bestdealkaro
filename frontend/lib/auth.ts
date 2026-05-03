// Client-side auth helpers (localStorage-based JWT)

export const AUTH_KEY = 'ck_auth';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  walletBalance?: number;
  referralCode?: string;
  totalEarned?: number;
  pendingCashback?: number;
}

export function getStoredAuth(): { token: string; user: AuthUser } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token || !parsed?.user) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setStoredAuth(token: string, user: AuthUser) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_KEY, JSON.stringify({ token, user }));
  // Mirror to legacy keys read by the admin layout / older code paths.
  try {
    localStorage.setItem('token', token);
    if (user?.role) localStorage.setItem('role', user.role);
  } catch {}
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_KEY);
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  } catch {}
}

export function getAuthHeaders(): Record<string, string> {
  const auth = getStoredAuth();
  if (!auth) return {};
  return { Authorization: `Bearer ${auth.token}` };
}
