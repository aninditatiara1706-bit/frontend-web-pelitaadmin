'use client';

import { useEffect } from 'react';

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error('Kesalahan aplikasi:', error);
  }, [error]);

  return (
    <html lang="id">
      <body style={{ margin: 0, background: '#f7f4fb', color: '#30213b', fontFamily: 'Arial, sans-serif' }}>
        <main style={{ alignItems: 'center', display: 'flex', justifyContent: 'center', minHeight: '100vh', padding: '24px' }}>
          <section style={{ background: '#fff', border: '1px solid #eee4f7', borderRadius: '24px', maxWidth: '480px', padding: '36px', textAlign: 'center', width: '100%' }}>
            <h1 style={{ fontSize: '24px', margin: '0 0 12px' }}>PELITA sedang mengalami kendala</h1>
            <p style={{ color: '#756b7d', lineHeight: 1.6, margin: 0 }}>Aplikasi mengalami kesalahan. Coba muat ulang halaman ini.</p>
            <button
              type="button"
              onClick={retry}
              style={{ background: 'linear-gradient(90deg, #7138e8, #bc43d0)', border: 0, borderRadius: '12px', color: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 700, marginTop: '24px', padding: '13px 20px' }}
            >
              Coba lagi
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
