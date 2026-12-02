'use client';

import { createContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/auth-service';
import type { ApiUser } from '../types/api';
import type { SessionContextValue } from '../types/session';

export const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<unknown | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    authService.getCurrentUser(controller.signal)
      .then(setUser)
      .catch((requestError: unknown) => {
        if (!controller.signal.aborted) {
          setUser(null);
          setError(requestError);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const clearSession = () => {
    setUser(null);
    setError(null);
  };

  const value = useMemo(
    () => ({ user, isLoading, error, clearSession }),
    [user, isLoading, error],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
