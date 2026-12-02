'use client';

import { usePathname } from 'next/navigation';
import Sidebar from './sidebar';
import { SessionProvider } from '../state/session-context';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicPage = pathname === '/' || pathname === '/login';

  if (isPublicPage) {
    return <>{children}</>;
  }

  return (
    <SessionProvider>
      {/* flex-col untuk HP (header di atas), md:flex-row untuk Desktop (sidebar di samping) */}
      <div className="flex h-screen w-full flex-col overflow-hidden bg-gray-50 md:flex-row">
        <Sidebar />

        {/* Hanya area main ini yang dapat di-scroll */}
        <main className="h-full flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </SessionProvider>
  );
}
