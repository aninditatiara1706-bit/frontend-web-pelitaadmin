
'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './sidebar';
import { apiRequest, type ApiUser } from '../lib/api';

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Halaman yang tidak membutuhkan login
  const isPublicPage =
    pathname === '/' || pathname === '/login';

  const [user, setUser] = useState<ApiUser | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (isPublicPage) {
      setUser(null);
      setChecking(false);
      return;
    }

    let active = true;

    setChecking(true);
    setUser(null);

    // Memeriksa session dari server
    apiRequest<ApiUser>('/auth/me')
      .then((response) => {
        if (!active) return;

        const currentUser = response.data;

        // Hanya Admin dan Super Admin yang boleh
        // masuk ke panel administrasi.
        if (
          currentUser.role !== 'ADMIN' &&
          currentUser.role !== 'SUPER_ADMIN'
        ) {
          router.replace('/');
          return;
        }

        // SUPER ADMIN hanya boleh membuka halaman Super Admin
        if (
          currentUser.role === 'SUPER_ADMIN' &&
          !pathname.startsWith('/superadmin')
        ) {
          router.replace('/superadmin/akun');
          return;
        }

        // ADMIN tidak boleh membuka halaman Super Admin
        if (
          currentUser.role === 'ADMIN' &&
          pathname.startsWith('/superadmin')
        ) {
          router.replace('/dashboard');
          return;
        }

        setUser(currentUser);
      })
      .catch(() => {
        if (active) {
          router.replace('/');
        }
      })
      .finally(() => {
        if (active) {
          setChecking(false);
        }
      });

    return () => {
      active = false;
    };
  }, [pathname, router, isPublicPage]);

  // Halaman utama dan login tidak memakai sidebar
  if (isPublicPage) {
    return <>{children}</>;
  }

  // Tampilan saat pemeriksaan session berlangsung
  if (checking || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-purple-700">
          Memeriksa akses akun...
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row h-screen w-full overflow-hidden bg-gray-50">
      <Sidebar user={user} />

      <main className="flex-1 h-full overflow-y-auto p-4 md:p-6">
        {children}
      </main>
    </div>
  );
}
