import type { ApiResponse, Category } from '../types/api';

export type {
  ApiResponse,
  ApiUser,
  Category,
  Examination,
  Participant,
  QueueRecord,
  Schedule,
} from '../types/api';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const configuredApiBaseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
const apiBaseUrl = configuredApiBaseUrl ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:4000/api' : '');

// Mengambil token JWT yang tersimpan
function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('jwt_token');
}

// Menyimpan token JWT
function saveToken(token: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem('jwt_token', token);
  }
}

// Menghapus token JWT saat logout
export function removeToken(): void {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('jwt_token');
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  if (!apiBaseUrl) {
    throw new Error('NEXT_PUBLIC_API_URL harus diatur saat build frontend untuk menunjuk ke URL backend.');
  }
  if (process.env.NODE_ENV === 'production' && !apiBaseUrl.startsWith('https://')) {
    throw new Error('NEXT_PUBLIC_API_URL di production harus menggunakan HTTPS.');
  }
  if (!apiBaseUrl.endsWith('/api')) {
    throw new Error('NEXT_PUBLIC_API_URL harus menunjuk ke base path backend yang berakhiran /api.');
  }

  let response: Response;
  const headers = new Headers(options.headers);

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Mengirim token JWT pada request berikutnya
  const token = getToken();

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  try {
    response = await fetch(`${apiBaseUrl}${path}`, {
      ...options,
      credentials: 'include',
      headers,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }

    throw new Error(
      `Tidak dapat terhubung ke backend (${apiBaseUrl}). Pastikan server backend berjalan.`,
    );
  }

  const result = (await response.json().catch(() => null)) as
    | (ApiResponse<T> & {
        token?: string;
        data?: T & { token?: string };
        details?: Array<{ message: string }>;
      })
    | null;

  if (!response.ok || !result?.success) {
    if (response.status === 401 && path !== '/auth/login') removeToken();
    const detail = result?.details?.map((item) => item.message).join(', ');
    throw new ApiError(
      detail || result?.message || 'Permintaan gagal',
      response.status,
    );
  }

  // Menyimpan token jika backend mengirimkannya
  const receivedToken = result.token ?? result.data?.token;

  if (typeof receivedToken === 'string' && receivedToken.length > 0) {
    saveToken(receivedToken);
  }

  return result;
}

export function displayCategory(category: Category) {
  return {
    BALITA: 'Balita',
    IBU_HAMIL: 'Ibu Hamil',
    LANSIA: 'Lansia',
  }[category];
}
