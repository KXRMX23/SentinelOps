const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5001/api";

const AUTH_STORAGE_KEY = "sentinelops_auth";

export type UserRole = "ADMIN" | "OPERATOR" | "VIEWER";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
  expiresAt: number;
}

interface LoginResponse {
  message: string;
  token: string;
  user: AuthUser;
}

export function getStoredSession(): AuthSession | null {
  try {
    const rawSession = localStorage.getItem(AUTH_STORAGE_KEY);

    if (!rawSession) return null;

    const session = JSON.parse(rawSession) as AuthSession;

    if (
      !session.token ||
      !session.user ||
      !session.expiresAt ||
      session.expiresAt <= Date.now()
    ) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }

    return session;
  } catch {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export async function login(
  email: string,
  password: string,
): Promise<AuthSession> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const result: LoginResponse | { message?: string } = await response
    .json()
    .catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message ?? `Login failed (${response.status})`,
    );
  }

  if (!("token" in result) || !result.token || !result.user) {
    throw new Error("Invalid authentication response.");
  }

  const session: AuthSession = {
    token: result.token,
    user: result.user,
    expiresAt: Date.now() + 60 * 60 * 1000,
  };

  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));

  return session;
}

export function logout(): void {
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export function getAuthToken(): string | null {
  return getStoredSession()?.token ?? null;
}