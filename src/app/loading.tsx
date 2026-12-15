export default function Loading() {
  return (
    <main
      aria-busy="true"
      aria-label="Memuat halaman"
      className="flex min-h-[60vh] items-center justify-center p-6"
    >
      <div className="w-full max-w-md rounded-3xl border border-purple-100 bg-white/90 p-7 shadow-xl shadow-purple-100/60">
        <div className="flex items-center gap-3">
          <span className="h-10 w-10 animate-pulse rounded-xl bg-gradient-to-br from-violet-300 to-fuchsia-300" />
          <span className="space-y-2">
            <span className="block h-3 w-36 animate-pulse rounded-full bg-violet-100" />
            <span className="block h-3 w-24 animate-pulse rounded-full bg-slate-100" />
          </span>
        </div>
        <p className="mt-6 text-sm font-medium text-slate-600">Memuat layanan Posyandu…</p>
        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-violet-100">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
        </div>
      </div>
    </main>
  );
}
