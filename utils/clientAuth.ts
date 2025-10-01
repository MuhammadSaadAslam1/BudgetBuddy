export interface Session {
  userId: string;
  email: string;
  token: string;
}

export function saveSession(session: Session): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('session', JSON.stringify(session));
  }
}

export function getSession(): Session | null {
  if (typeof window !== 'undefined') {
    const sessionData = localStorage.getItem('session');
    if (sessionData) {
      try {
        return JSON.parse(sessionData);
      } catch {
        return null;
      }
    }
  }
  return null;
}

export function clearSession(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('session');
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}
