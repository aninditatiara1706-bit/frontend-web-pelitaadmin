'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, ApiUser } from '../../../../lib/api';
import Image from 'next/image';

export default function LoginPage({
  role,
  sessionExpired,
}: {
  role: 'ADMIN' | 'KADER';
  sessionExpired: boolean;
}) {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState(role);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);
    try {
      const response = await apiRequest<{ token: string; user: ApiUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, role: selectedRole }),
      });
      router.replace(response.data.user.role === 'ADMIN' ? '/superadmin/rekapitulasi' : '/dashboard');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Login gagal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">

      <div className="w-full max-w-xl rounded-3xl border border-gray-100 bg-white p-7 text-center shadow-xl sm:p-10">
        
        <div className="flex flex-col items-center justify-center mb-3">
          <div className="w-16 h-16 relative flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="Logo Pelita"
              width={64}
              height={64}
              className="object-contain"
              priority
            />
          </div>
          <span className="font-extrabold text-xl tracking-wider text-black mt-1">
            PELITA
          </span>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          {sessionExpired && (
            <p role="alert" className="rounded-xl bg-amber-50 px-3 py-2 text-left text-xs text-amber-800">
              Sesi berakhir. Silakan masuk kembali.
            </p>
          )}
          {errorMessage && (
            <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-left text-xs text-red-700">
              {errorMessage}
            </p>
          )}

          <div>
            <label htmlFor="role" className="mb-2 block text-left text-sm font-medium text-gray-800">
              Masuk sebagai
            </label>
            <select
              id="role"
              name="role"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value === 'ADMIN' ? 'ADMIN' : 'KADER')}
              className="w-full rounded-2xl border border-purple-100 bg-purple-50/50 px-4 py-4 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
            >
              <option value="KADER">Kader</option>
              <option value="ADMIN">Super Admin</option>
            </select>
          </div>

          <div>
            <input
              name="email"
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="Email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-purple-100 bg-purple-50/50 px-4 py-4 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <div className="relative">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-purple-100 bg-purple-50/50 py-4 pl-4 pr-10 text-base text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-400"
            />
            
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer p-1 transition-colors"
            >
              {showPassword ? (

                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              ) : (

                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858-5.908a10.016 10.016 0 014.122-.863c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21M3 3l18 18" />
                </svg>
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 w-full rounded-2xl bg-gradient-to-r from-[#8648BB] to-[#C75BD5] py-4 text-base font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? 'Memeriksa...' : 'Masuk'}
          </button>
        </form>
      </div>
    </div>
  );
}
