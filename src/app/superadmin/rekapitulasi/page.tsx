'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Baby,
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  HeartPulse,
  PersonStanding,
  Search,
  Users,
} from 'lucide-react';
import { apiRequest, Category, displayCategory, Examination } from '../../../lib/api';
import { useSession } from '../../../hooks/use-session';

type Counts = { terdaftar: number; diperiksa: number; belumDiperiksa: number };
type Summary = { perKategori: Record<Category, Counts>; total: Counts };

const categories: Category[] = ['BALITA', 'IBU_HAMIL', 'LANSIA'];
const categoryVisuals: Record<Category, { icon: typeof Baby; color: string; iconColor: string }> = {
  BALITA: { icon: Baby, color: 'border-blue-200 bg-blue-50/80', iconColor: 'bg-blue-100 text-blue-700' },
  IBU_HAMIL: { icon: HeartPulse, color: 'border-pink-200 bg-pink-50/80', iconColor: 'bg-pink-100 text-pink-700' },
  LANSIA: { icon: PersonStanding, color: 'border-violet-200 bg-violet-50/80', iconColor: 'bg-violet-100 text-violet-700' },
};

const currentPeriod = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

function monthLabel(period: string) {
  const [year, month] = period.split('-').map(Number);
  if (!year || !month || month < 1 || month > 12) return 'Periode belum dipilih';
  return new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1, 1));
}

function dateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Tanggal tidak tersedia';
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export default function AdminRekapitulasiPage() {
  const [period, setPeriod] = useState(currentPeriod);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [history, setHistory] = useState<Examination[]>([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPages, setHistoryPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { user: admin } = useSession();
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isNotificationsOpen) return;

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!notificationRef.current?.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsNotificationsOpen(false);
    };

    document.addEventListener('pointerdown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [isNotificationsOpen]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setErrorMessage('');
      setHistory([]);
      const params = new URLSearchParams({ page: String(page), limit: '8', periode: period });
      if (search.trim()) params.set('q', search.trim());
      try {
        const [summaryResponse, historyResponse] = await Promise.all([
          apiRequest<Summary>(`/admin/rekapitulasi/summary?periode=${period}`, { signal: controller.signal }),
          apiRequest<Examination[]>(`/admin/rekapitulasi/riwayat?${params}`, { signal: controller.signal }),
        ]);
        setSummary(summaryResponse.data);
        setHistory(historyResponse.data);
        setHistoryTotal(historyResponse.meta?.total ?? historyResponse.data.length);
        setHistoryPages(historyResponse.meta?.totalPages ?? 1);
      } catch (error) {
        if (!controller.signal.aborted) setErrorMessage(error instanceof Error ? error.message : 'Gagal memuat rekapitulasi.');
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 150);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [period, page, search]);

  const pageNumbers = useMemo(() => {
    if (historyPages <= 1) return [1];
    const firstVisible = Math.max(1, Math.min(page - 2, historyPages - 4));
    return Array.from({ length: Math.min(5, historyPages) }, (_, index) => firstVisible + index);
  }, [page, historyPages]);

  async function exportReport() {
    setIsExporting(true);
    setErrorMessage('');
    try {
      const rows: Examination[] = [];
      let currentPage = 1;
      let totalPages = 1;
      do {
        const params = new URLSearchParams({ page: String(currentPage), limit: '100', periode: period });
        if (search.trim()) params.set('q', search.trim());
        const result = await apiRequest<Examination[]>(`/admin/rekapitulasi/riwayat?${params}`);
        rows.push(...result.data);
        totalPages = result.meta?.totalPages ?? 1;
        currentPage += 1;
      } while (currentPage <= totalPages);

      const csvRows = [
        ['No', 'Nama Peserta', 'NIK', 'Kategori', 'Tanggal Pemeriksaan', 'Jadwal', 'Status'],
        ...rows.map((item, index) => [
          String(index + 1), item.peserta.nama, item.peserta.nik, displayCategory(item.peserta.kategori),
          dateLabel(item.tanggalPemeriksaan), item.jadwal.lokasi,
          item.statusPemeriksaan === 'SELESAI' ? 'Selesai' : 'Belum diperiksa',
        ]),
      ];
      const blob = new Blob([`\uFEFF${csvRows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `rekap-pelayanan-${period}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 100);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal mengekspor laporan.');
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <div className="-m-4 min-h-full bg-[#f4f6fb] p-4 sm:p-5 md:-m-6 md:p-6">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_3px_14px_rgba(39,52,90,0.04)]">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-700"><FileText size={22} /></span>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#26163b] sm:text-2xl">Rekapitulasi</h1>
              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">Pantau data pelayanan Posyandu berdasarkan periode yang dipilih.</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div ref={notificationRef} className="relative">
              <button
                type="button"
                aria-label="Buka notifikasi pemeriksaan"
                aria-expanded={isNotificationsOpen}
                aria-controls="admin-notifications"
                onClick={() => setIsNotificationsOpen((open) => !open)}
                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-violet-50 text-violet-700 transition hover:bg-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <Bell size={18} />
                {(summary?.total.belumDiperiksa ?? 0) > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
                    {summary!.total.belumDiperiksa > 99 ? '99+' : summary!.total.belumDiperiksa}
                  </span>
                )}
              </button>
              {isNotificationsOpen && (
                <section
                  id="admin-notifications"
                  aria-label="Notifikasi pemeriksaan"
                  aria-live="polite"
                  className="absolute right-0 top-12 z-50 w-[min(21rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-[0_18px_50px_rgba(48,28,70,0.18)]"
                >
                  <div className="flex items-center gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 to-fuchsia-50 px-4 py-3.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-violet-700 shadow-sm"><HeartPulse size={18} /></span>
                    <div>
                      <h2 className="text-sm font-bold text-[#35204a]">Notifikasi</h2>
                      <p className="text-[11px] text-slate-500">Pembaruan layanan Posyandu</p>
                    </div>
                  </div>
                  <div className="p-4">
                    {isLoading && !summary ? (
                      <p className="text-sm text-slate-600">Memuat status pemeriksaan...</p>
                    ) : errorMessage && !summary ? (
                      <p className="text-sm text-slate-600">Status notifikasi belum dapat dimuat.</p>
                    ) : (summary?.total.belumDiperiksa ?? 0) > 0 ? (
                      <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50/70 p-3">
                        <span className="mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
                        <div>
                          <p className="text-sm font-semibold text-slate-800">Pemeriksaan perlu ditindaklanjuti</p>
                          <p className="mt-1 text-xs leading-5 text-slate-600">{summary!.total.belumDiperiksa} pemeriksaan belum selesai pada periode {monthLabel(period)}.</p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3">
                        <p className="text-sm font-semibold text-slate-800">Belum ada notifikasi baru</p>
                        <p className="mt-1 text-xs leading-5 text-slate-600">Status pemeriksaan periode {monthLabel(period)} sudah terpantau.</p>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </div>
            <div className="hidden items-center gap-2.5 border-l border-slate-200 pl-3 sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-200 to-fuchsia-200 text-sm font-bold text-violet-800">{admin?.name?.charAt(0).toUpperCase() ?? 'A'}</span>
              <span className="max-w-48"><strong className="block truncate text-xs text-slate-800">{admin?.name ?? 'Admin'}</strong><small className="block truncate text-[10px] text-slate-500">Super Admin Puskesmas</small></span>
            </div>
          </div>
        </header>

        {errorMessage && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>}

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_3px_14px_rgba(39,52,90,0.035)] sm:px-4">
          <label className="flex min-h-11 min-w-[230px] items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3">
            <CalendarDays size={18} className="shrink-0 text-violet-700" />
            <span className="text-[10px] leading-tight text-slate-500"><span className="block font-semibold">Periode</span><span className="text-xs font-bold text-slate-800">{monthLabel(period)}</span></span>
            <input aria-label="Pilih periode" type="month" value={period} onChange={(event) => { if (!event.target.value) return; setPeriod(event.target.value); setPage(1); }} className="ml-auto min-w-0 max-w-[132px] bg-transparent text-xs text-slate-600 outline-none" />
          </label>
          <button type="button" onClick={exportReport} disabled={isExporting} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-purple-600 px-4 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-wait disabled:opacity-60">
            <Download size={16} />{isExporting ? 'Menyiapkan...' : 'Export Laporan'}
          </button>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_3px_14px_rgba(39,52,90,0.035)] sm:p-5">
          <div className="mb-3 flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-700"><Users size={17} /></span>
            <div><h2 className="text-sm font-bold text-[#35204a]">Ringkasan Data Peserta</h2><p className="text-[11px] text-slate-500">Data peserta yang tercatat pada periode {monthLabel(period)}.</p></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SummaryCard title="Total Peserta" value={summary?.total.terdaftar} icon={Users} tone="violet" loading={isLoading} />
            {categories.map((category) => {
              const Icon = categoryVisuals[category].icon;
              const tone = category === 'BALITA' ? 'blue' : category === 'IBU_HAMIL' ? 'pink' : 'violet';
              return <SummaryCard key={category} title={displayCategory(category)} value={summary?.perKategori[category].terdaftar} icon={Icon} tone={tone} loading={isLoading} />;
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_3px_14px_rgba(39,52,90,0.035)] sm:p-5">
          <div className="mb-3 flex items-start gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-700"><CalendarDays size={17} /></span>
            <div><h2 className="text-sm font-bold text-[#35204a]">Rekapitulasi Pelayanan Posyandu</h2><p className="text-[11px] text-slate-500">Jumlah peserta yang diperiksa dan belum diperiksa pada periode {monthLabel(period)}.</p></div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs">
              <thead className="bg-gradient-to-r from-[#7040ba] to-[#9855d1] text-white"><tr><th className="px-4 py-2.5 font-semibold">Kategori</th><th className="px-4 py-2.5 text-center font-semibold">Jumlah Peserta</th><th className="px-4 py-2.5 text-center font-semibold">Diperiksa</th><th className="px-4 py-2.5 text-center font-semibold">Belum Diperiksa</th></tr></thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {categories.map((category) => {
                  const Icon = categoryVisuals[category].icon;
                  const tone = categoryVisuals[category];
                  const counts = summary?.perKategori[category];
                  return <tr key={category} className="transition hover:bg-violet-50/40"><td className="px-4 py-2.5"><span className="flex items-center gap-2.5"><span className={`flex h-7 w-7 items-center justify-center rounded-full ${tone.iconColor}`}><Icon size={15} /></span><span className="font-medium">{displayCategory(category)}</span></span></td><td className="px-4 py-2.5 text-center">{counts?.terdaftar ?? '—'}</td><td className="px-4 py-2.5 text-center">{counts?.diperiksa ?? '—'}</td><td className="px-4 py-2.5 text-center">{counts?.belumDiperiksa ?? '—'}</td></tr>;
                })}
                <tr className="bg-violet-50/70 font-bold text-violet-950"><td className="px-4 py-2.5">Total</td><td className="px-4 py-2.5 text-center">{summary?.total.terdaftar ?? '—'}</td><td className="px-4 py-2.5 text-center">{summary?.total.diperiksa ?? '—'}</td><td className="px-4 py-2.5 text-center">{summary?.total.belumDiperiksa ?? '—'}</td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_3px_14px_rgba(39,52,90,0.035)] sm:p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-100 text-violet-700"><FileText size={17} /></span><div><h2 className="text-sm font-bold text-[#35204a]">Riwayat Pelayanan</h2><p className="text-[11px] text-slate-500">Data riwayat pemeriksaan peserta pada periode {monthLabel(period)}.</p></div></div>
            <label className="flex h-9 w-full max-w-xs items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-400 focus-within:border-violet-300 focus-within:bg-white">
              <Search size={15} />
              <input type="search" aria-label="Cari riwayat pelayanan" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Cari nama peserta atau NIK..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" />
            </label>
          </div>
          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[750px] border-collapse text-left text-xs">
              <thead className="bg-violet-50 text-slate-700"><tr><th className="w-14 px-3 py-2.5 text-center font-semibold">No.</th><th className="px-3 py-2.5 font-semibold">Nama</th><th className="px-3 py-2.5 font-semibold">Kategori</th><th className="px-3 py-2.5 font-semibold">Tanggal</th><th className="px-3 py-2.5 font-semibold">Jenis Pelayanan</th></tr></thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {history.map((item, index) => {
                  const tone = categoryVisuals[item.peserta.kategori];
                  const Icon = tone.icon;
                  return <tr key={item.id} className="transition hover:bg-violet-50/40"><td className="px-3 py-2.5 text-center text-slate-500">{(page - 1) * 8 + index + 1}</td><td className="px-3 py-2.5"><span className="font-medium text-slate-800">{item.peserta.nama}</span><span className="ml-2 text-[10px] text-slate-400">{item.peserta.nik}</span></td><td className="px-3 py-2.5"><span className="inline-flex items-center gap-1.5"><span className={`flex h-5 w-5 items-center justify-center rounded-full ${tone.iconColor}`}><Icon size={12} /></span>{displayCategory(item.peserta.kategori)}</span></td><td className="px-3 py-2.5">{dateLabel(item.tanggalPemeriksaan)}</td><td className="px-3 py-2.5">Pemeriksaan</td></tr>;
                })}
                {!history.length && <tr><td colSpan={5} className="px-4 py-8 text-center text-slate-500">{isLoading ? 'Memuat riwayat...' : 'Belum ada riwayat pelayanan pada periode ini.'}</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
            <span>Menampilkan {history.length ? (page - 1) * 8 + 1 : 0}–{Math.min((page - 1) * 8 + history.length, historyTotal)} dari {historyTotal} data</span>
            <nav aria-label="Halaman riwayat pelayanan" className="flex items-center gap-1">
              <button type="button" aria-label="Halaman sebelumnya" disabled={page <= 1 || isLoading} onClick={() => setPage((value) => Math.max(1, value - 1))} className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 transition hover:bg-violet-50 disabled:opacity-40"><ChevronLeft size={15} /></button>
              {pageNumbers.map((number) => <button key={number} type="button" aria-current={number === page ? 'page' : undefined} onClick={() => setPage(number)} className={`h-7 min-w-7 rounded-md px-2 font-semibold transition ${number === page ? 'bg-violet-700 text-white shadow-sm' : 'text-slate-600 hover:bg-violet-50'}`}>{number}</button>)}
              <button type="button" aria-label="Halaman berikutnya" disabled={page >= historyPages || isLoading} onClick={() => setPage((value) => Math.min(historyPages, value + 1))} className="flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 transition hover:bg-violet-50 disabled:opacity-40"><ChevronRight size={15} /></button>
            </nav>
          </div>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, tone, loading }: { title: string; value?: number; icon: typeof Users; tone: 'violet' | 'blue' | 'pink'; loading: boolean }) {
  const tones = {
    violet: 'border-violet-200 bg-gradient-to-br from-violet-50 to-white text-violet-800',
    blue: 'border-blue-200 bg-gradient-to-br from-blue-50 to-white text-blue-800',
    pink: 'border-pink-200 bg-gradient-to-br from-pink-50 to-white text-pink-800',
  };
  const iconTones = { violet: 'bg-violet-100 text-violet-700', blue: 'bg-blue-100 text-blue-700', pink: 'bg-pink-100 text-pink-700' };
  return (
    <article className={`flex min-h-[92px] items-center gap-3 rounded-xl border p-3.5 ${tones[tone]}`}>
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${iconTones[tone]}`}><Icon size={20} /></span>
      <span className="min-w-0"><span className="block truncate text-[11px] font-semibold">{title}</span><strong className="mt-0.5 block text-2xl leading-none">{loading ? '…' : value ?? 0}</strong><small className="mt-1 block text-[10px] opacity-70">peserta</small></span>
    </article>
  );
}
