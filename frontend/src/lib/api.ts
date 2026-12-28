const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('erp_access_token');
}

export function setTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem('erp_access_token', accessToken);
  localStorage.setItem('erp_refresh_token', refreshToken);
}

export function clearTokens() {
  localStorage.removeItem('erp_access_token');
  localStorage.removeItem('erp_refresh_token');
  localStorage.removeItem('erp_user');
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && typeof window !== 'undefined') {
    const refreshToken = localStorage.getItem('erp_refresh_token');
    if (refreshToken && !path.includes('/auth/refresh')) {
      const refRes = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (refRes.ok) {
        const refJson = await refRes.json();
        setTokens(refJson.data.accessToken, refJson.data.refreshToken);
        return apiFetch<T>(path, options);
      }
      clearTokens();
    }
  }

  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }
  return json as T;
}
