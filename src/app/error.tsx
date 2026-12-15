'use client';

import { useEffect } from 'react';

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error('Kesalahan halaman:', error);
  }, [error]);

  return (
    <main className="flex min-h-[60vh] items-center justify-center p-6">
      <section role="alert" className="w-full max-w-lg rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-xl shadow-rose-100/50">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-2xl font-bold text-rose-600">!</span>
        <h1 className="mt-5 text-2xl font-bold text-slate-900">Halaman mengalami kendala</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">Terjadi kesalahan saat memuat halaman. Silakan coba lagi.</p>
        <button
          type="button"
          onClick={retry}
          className="mt-6 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200"
        >
          Coba lagi
        </button>
      </section>
    </main>
  );
}
