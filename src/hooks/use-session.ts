'use client';

import { useContext } from 'react';
import { SessionContext } from '../state/session-context';

export function useSession() {
  const session = useContext(SessionContext);

  if (!session) {
    throw new Error('useSession harus digunakan di dalam SessionProvider.');
  }

  return session;
}
