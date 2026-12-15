import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center p-6">
      <section className="w-full max-w-lg rounded-3xl border border-purple-100 bg-white p-8 text-center shadow-xl shadow-purple-100/50">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-violet-600">PELITA</p>
        <h1 className="mt-3 text-6xl font-extrabold tracking-tight text-[#30213b]">404</h1>
        <p className="mt-3 text-lg font-semibold text-slate-800">Halaman tidak ditemukan</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">Alamat yang dibuka tidak tersedia atau sudah dipindahkan.</p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200"
        >
          Kembali ke beranda
        </Link>
      </section>
    </main>
  );
}
