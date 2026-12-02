import type { ApiUser } from './api';

export type SessionContextValue = {
  user: ApiUser | null;
  isLoading: boolean;
  error: unknown | null;
  clearSession: () => void;
};
