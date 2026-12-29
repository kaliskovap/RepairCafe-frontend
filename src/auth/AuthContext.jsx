import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { fetchCurrentProfile } from '../api/repairRequests.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('repairCafeSession') || 'null');
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (!session?.token) return undefined;
    const controller = new AbortController();
    fetchCurrentProfile({ token: session.token, signal: controller.signal })
      .then(() => {
        // The current backend /profile route looks users up by name, not JWT user ID.
        // Use it only to validate the token; do not overwrite the cached identity/role.
      })
      .catch((error) => {
        if (error?.name === 'AbortError' || controller.signal.aborted) return;
        if (/vypršelo|401/i.test(error?.message || '')) {
          localStorage.removeItem('repairCafeSession');
          setSession(null);
        }
      });
    return () => controller.abort();
  // Validate once per token, not after profile state refreshes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token]);

  const value = useMemo(
    () => ({
      session,
      signIn: (data) => {
        const next = { token: data.token, user: data.user };
        localStorage.setItem('repairCafeSession', JSON.stringify(next));
        setSession(next);
      },
      updateSession: (data) => {
        const next = { token: data.token, user: data.user };
        localStorage.setItem('repairCafeSession', JSON.stringify(next));
        setSession(next);
      },
      signOut: () => {
        localStorage.removeItem('repairCafeSession');
        setSession(null);
      },
    }),
    [session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
