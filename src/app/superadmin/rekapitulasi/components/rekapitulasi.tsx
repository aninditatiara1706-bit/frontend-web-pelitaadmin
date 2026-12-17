'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import {
  apiRequest,
  displayCategory,
  type Category,
} from '../../../../lib/api';

type Stats = {
  totalPeserta: number;
  perKategori: Record<Category, number>;
  pesertaBaruPeriode: number;
  pesertaBaruBulanSebelumnya: number;
  perubahanPersen: number | null;
};

type SummaryCounts = {
  terdaftar: number;
  diperiksa: number;
  belumDiperiksa: number;
};

type Summary = {
  perKategori: Record<Category, SummaryCounts>;
  total: SummaryCounts;
};

type Trend = {
  periode: string;
  jumlahPelayanan: number;
};

type TrendRange = 3 | 6 | 12;

const categories: Category[] = [
  'BALITA',
  'IBU_HAMIL',
  'LANSIA',
];

const shortMonthNames = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
];

const currentPeriod = () => {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}`;
};

function monthLabel(period: string) {
  const [year, month] = period.split('-').map(Number);

  return new Intl.DateTimeFormat('id-ID', {
    month: 'long',
    year: 'numeric',
  }).format(new Date(year!, month! - 1, 1));
}

export default function RekapitulasiPage() {
  const [period, setPeriod] = useState(currentPeriod);

  const [isPeriodPickerOpen, setIsPeriodPickerOpen] =
    useState(false);

  const [selectedYear, selectedMonth] = period
    .split('-')
    .map(Number);

  // Mengubah tahun periode
  const changeYear = (year: number) => {
    setPeriod(
      `${year}-${String(selectedMonth).padStart(2, '0')}`
    );
  };

  const changeMonth = (month: number) => {
    setPeriod(
      `${selectedYear}-${String(month).padStart(2, '0')}`
    );

    setIsPeriodPickerOpen(false);
  };

  const [stats, setStats] = useState<Stats | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [trends, setTrends] = useState<Trend[]>([]);

  const [trendRange, setTrendRange] =
    useState<TrendRange>(3);

  // Titik yang sedang terkena kursor
  const [hoveredTrendIndex, setHoveredTrendIndex] =
    useState<number | null>(null);

  // Titik yang diklik agar tooltip tetap terbuka
  const [selectedTrendIndex, setSelectedTrendIndex] =
    useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Mengambil data dari backend
  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const [
          statsResponse,
          summaryResponse,
          trendResponse,
        ] = await Promise.all([
          apiRequest<Stats>(
            `/rekapitulasi/stats?periode=${period}`,
            { signal: controller.signal }
          ),

          apiRequest<Summary>(
            `/rekapitulasi/summary?periode=${period}`,
            { signal: controller.signal }
          ),

          apiRequest<Trend[]>(
            '/rekapitulasi/trends',
            { signal: controller.signal }
          ),
        ]);

        setStats(statsResponse.data);
        setSummary(summaryResponse.data);
        setTrends(trendResponse.data);

        setHoveredTrendIndex(null);
        setSelectedTrendIndex(null);
      } catch (error) {
        if (controller.signal.aborted) return;

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Gagal memuat data rekapitulasi.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 200);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [period]);

  // Data grafik mengikuti pilihan 3, 6, atau 12 bulan
  const visibleTrends = useMemo(() => {
    if (!trends.length) return [];

    return trends
      .slice()
      .sort((a, b) => a.periode.localeCompare(b.periode))
      .slice(-trendRange);
  }, [trends, trendRange]);

  // Tooltip mengikuti hover, tetapi titik yang diklik tetap terkunci
  const activeTrendIndex =
    hoveredTrendIndex ?? selectedTrendIndex;

  const activeTrend =
    activeTrendIndex !== null
      ? visibleTrends[activeTrendIndex] ?? null
      : null;

  const percentText =
    stats?.perubahanPersen != null
      ? `${
          stats.perubahanPersen > 0
            ? '↑'
            : stats.perubahanPersen < 0
              ? '↓'
              : ''
        }${Math.abs(stats.perubahanPersen)}%`
      : undefined;

  return (
    <div className="space-y-6 bg-white p-4 text-slate-900 md:p-6 xl:p-8">

      {/* HEADER */}
      <header className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-950 md:text-[26px]">
          Rekapitulasi Data Pelayanan
        </h1>

        <p className="text-xs text-slate-600 md:text-sm">
          Ringkasan data dari peserta dan layanan Posyandu secara otomatis dari hasil input kader
        </p>
      </header>

      {errorMessage && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {errorMessage}
        </p>
      )}

      {/* PEMILIH PERIODE COMPACT */}
      <div className="relative w-full max-w-[330px]">

        <button
          type="button"
          onClick={() =>
            setIsPeriodPickerOpen((prev) => !prev)
          }
          aria-expanded={isPeriodPickerOpen}
          aria-label="Pilih periode rekapitulasi"
          className="flex w-full items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm transition hover:border-purple-300 hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-200 bg-purple-50 text-purple-600">
              <CalendarDays size={21} strokeWidth={1.8} />
            </span>

            <div className="text-left">
              <span className="block text-[11px] font-medium text-slate-500">
                Periode Rekapitulasi
              </span>

              <span className="block text-sm font-semibold text-slate-900">
                {monthLabel(period)}
              </span>
            </div>
          </div>

          <ChevronDown
            size={18}
            className={`shrink-0 text-purple-600 transition-transform duration-200 ${
              isPeriodPickerOpen ? 'rotate-180' : ''
            }`}
          />
        </button>

        {/* PANEL PILIH BULAN */}
        {isPeriodPickerOpen && (
          <div className="absolute left-0 top-full z-30 mt-2 w-full rounded-xl border border-slate-200 bg-white p-4 shadow-lg">

            {/* NAVIGASI TAHUN */}
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Pilih Tahun
              </span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => changeYear(selectedYear - 1)}
                  aria-label="Tahun sebelumnya"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-purple-50 hover:text-purple-600"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-[48px] text-center text-base font-bold text-purple-700">
                  {selectedYear}
                </span>

                <button
                  type="button"
                  onClick={() => changeYear(selectedYear + 1)}
                  aria-label="Tahun berikutnya"
                  className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-purple-50 hover:text-purple-600"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="mb-3 border-t border-slate-100" />

            {/* GRID BULAN */}
            <div className="grid grid-cols-3 gap-2">
              {shortMonthNames.map((month, index) => {
                const monthNumber = index + 1;

                const isSelected =
                  selectedMonth === monthNumber;

                return (
                  <button
                    key={month}
                    type="button"
                    onClick={() => changeMonth(monthNumber)}
                    aria-pressed={isSelected}
                    className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition duration-150 ${
                      isSelected
                        ? 'border-purple-600 bg-purple-600 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700'
                    }`}
                  >
                    {month}
                  </button>
                );
              })}
            </div>

          </div>
        )}
      </div>

      {/* KARTU STATISTIK */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Peserta"
          value={stats?.totalPeserta}
          percent={percentText}
          subtitle={
            stats?.perubahanPersen == null
              ? 'Belum ada pembanding'
              : 'dibanding bulan lalu'
          }
        />

        {categories.map((category) => (
          <StatCard
            key={category}
            title={displayCategory(category)}
            value={stats?.perKategori[category]}
            percent={percentText}
            subtitle="dibanding bulan lalu"
          />
        ))}

      </section>

      {/* REKAP PELAYANAN DAN GRAFIK */}
      <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">

        {/* REKAP PELAYANAN */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">

          <h2 className="mb-4 text-lg font-bold text-slate-950">
            Rekap Pelayanan
          </h2>

          <div className="overflow-hidden rounded-xl border border-slate-700">

            <table className="min-w-full border-collapse text-center text-sm">

              <thead>
                <tr className="bg-[#8E3CCB] text-white">

                  <th className="border-r border-slate-700 px-4 py-2.5 font-medium">
                    Kategori
                  </th>

                  <th className="border-r border-slate-700 px-4 py-2.5 font-medium">
                    Terdaftar
                  </th>

                  <th className="border-r border-slate-700 px-4 py-2.5 font-medium">
                    Diperiksa
                  </th>

                  <th className="px-4 py-2.5 font-medium">
                    Belum Diperiksa
                  </th>

                </tr>
              </thead>

              <tbody className="bg-white text-slate-900">

                {categories.map((category) => {
                  const counts = summary?.perKategori[category];

                  return (
                    <tr
                      key={category}
                      className="border-t border-slate-700"
                    >
                      <td className="border-r border-slate-700 px-4 py-3 font-medium">
                        {displayCategory(category)}
                      </td>

                      <td className="border-r border-slate-700 px-4 py-3">
                        {counts?.terdaftar ?? '—'}
                      </td>

                      <td className="border-r border-slate-700 px-4 py-3">
                        {counts?.diperiksa ?? '—'}
                      </td>

                      <td className="px-4 py-3">
                        {counts?.belumDiperiksa ?? '—'}
                      </td>
                    </tr>
                  );
                })}

                <tr className="border-t border-slate-700 font-semibold text-slate-950">

                  <td className="border-r border-slate-700 px-4 py-3">
                    Total
                  </td>

                  <td className="border-r border-slate-700 px-4 py-3">
                    {summary?.total.terdaftar ?? '—'}
                  </td>

                  <td className="border-r border-slate-700 px-4 py-3">
                    {summary?.total.diperiksa ?? '—'}
                  </td>

                  <td className="px-4 py-3">
                    {summary?.total.belumDiperiksa ?? '—'}
                  </td>

                </tr>

              </tbody>
            </table>

          </div>
        </div>

        {/* TREN JUMLAH PELAYANAN */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

          <style jsx>{`
            @keyframes chartEnter {
              from {
                opacity: 0;
                transform: translateY(8px);
              }
              to {
                opacity: 1;
                transform: translateY(0);
              }
            }

            @keyframes tooltipFade {
              from {
                opacity: 0;
              }
              to {
                opacity: 1;
              }
            }

            .chart-enter {
              animation: chartEnter 350ms ease-out both;
            }

            .chart-tooltip {
              animation: tooltipFade 180ms ease-out both;
            }

            @media (prefers-reduced-motion: reduce) {
              .chart-enter,
              .chart-tooltip {
                animation: none;
              }
            }
          `}</style>

          {/* JUDUL DAN PILIHAN RENTANG */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

            <h2 className="text-lg font-bold text-slate-950">
              Tren Jumlah Pelayanan
            </h2>

            <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-1">

              {([3, 6, 12] as TrendRange[]).map((range) => (
                <button
                  key={range}
                  type="button"
                  onClick={() => {
                    setTrendRange(range);
                    setHoveredTrendIndex(null);
                    setSelectedTrendIndex(null);
                  }}
                  className={`rounded-full px-4 py-2 text-xs font-semibold transition-all duration-300 ${
                    trendRange === range
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'text-slate-500 hover:bg-purple-50 hover:text-purple-700'
                  }`}
                >
                  {range} Bulan
                </button>
              ))}

            </div>
          </div>

          {/* GRAFIK */}
          {visibleTrends.length > 0 ? (
            <div
              key={`${period.slice(0, 4)}-${trendRange}`}
              className="chart-enter pt-4"
            >
              {(() => {
                const width = 760;
                const height = 340;

                const left = 65;
                const right = 65;
                const top = 65;
                const bottom = 55;

                const plotWidth = width - left - right;
                const plotHeight = height - top - bottom;

                const maxValue = Math.max(
                  ...visibleTrends.map(
                    (item) => item.jumlahPelayanan
                  ),
                  5
                );

                const maxScale =
                  Math.ceil(maxValue / 5) * 5;

                const points = visibleTrends.map(
                  (item, index) => {
                    const x =
                      visibleTrends.length === 1
                        ? width / 2
                        : left +
                          (index / (visibleTrends.length - 1)) *
                            plotWidth;

                    const zeroOffset = 12;

                    const y =
                      top +
                      plotHeight -
                      zeroOffset -
                      (item.jumlahPelayanan / maxScale) *
                        (plotHeight - zeroOffset);

                    return {
                      x,
                      y,
                      value: item.jumlahPelayanan,
                      periode: item.periode,
                    };
                  }
                );

                const linePath = points
                  .map(
                    (point, index) =>
                      `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`
                  )
                  .join(' ');

                const areaPath =
                  points.length > 1
                    ? `${linePath} L ${
                        points[points.length - 1].x
                      } ${top + plotHeight} L ${
                        points[0].x
                      } ${top + plotHeight} Z`
                    : '';

                const activePoint =
                  activeTrendIndex !== null
                    ? points[activeTrendIndex] ?? null
                    : null;

                return (
                  <>
                    <div className="w-full">

                      <svg
                        viewBox={`0 0 ${width} ${height}`}
                        className="h-auto w-full overflow-visible"
                        role="img"
                        aria-label={`Tren pelayanan ${trendRange} bulan`}
                      >

                        <defs>

                          <linearGradient
                            id="superAdminTrendArea"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#9333EA"
                              stopOpacity="0.20"
                            />

                            <stop
                              offset="100%"
                              stopColor="#9333EA"
                              stopOpacity="0.01"
                            />
                          </linearGradient>

                          <filter
                            id="superAdminTrendShadow"
                            x="-30%"
                            y="-30%"
                            width="160%"
                            height="160%"
                          >
                            <feDropShadow
                              dx="0"
                              dy="2"
                              stdDeviation="3"
                              floodColor="#9333EA"
                              floodOpacity="0.18"
                            />
                          </filter>

                        </defs>

                        {/* GARIS GRID DAN ANGKA SUMBU Y */}
                        {Array.from({ length: 6 }, (_, index) => {
                          const value =
                            maxScale - (maxScale / 5) * index;

                          const y =
                            top + (plotHeight / 5) * index;

                          return (
                            <g key={index}>

                              <line
                                x1={left}
                                y1={y}
                                x2={width - right}
                                y2={y}
                                stroke="#E5E7EB"
                                strokeWidth="1"
                                strokeDasharray="4 5"
                              />

                              <text
                                x={left - 16}
                                y={y + 7}
                                textAnchor="end"
                                fontSize="22"
                                fontWeight="600"
                                fill="#64748B"
                              >
                                {Math.round(value)}
                              </text>

                            </g>
                          );
                        })}

                        {/* AREA GRADIEN */}
                        {points.length > 1 && (
                          <path
                            d={areaPath}
                            fill="url(#superAdminTrendArea)"
                          />
                        )}

                        {/* GARIS GRAFIK */}
                        {points.length > 1 && (
                          <path
                            d={linePath}
                            fill="none"
                            stroke="#9333EA"
                            strokeWidth="4.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            filter="url(#superAdminTrendShadow)"
                          />
                        )}

                        {/* TITIK GRAFIK */}
                        {points.map((point, index) => {
                          const isHovered =
                            hoveredTrendIndex === index;

                          const isSelected =
                            selectedTrendIndex === index;

                          const isActive =
                            isHovered || isSelected;

                          return (
                            <g
                              key={point.periode}
                              role="button"
                              tabIndex={0}
                              className="cursor-pointer"
                              aria-label={`${monthLabel(point.periode)}: ${point.value} pelayanan`}
                              aria-pressed={isSelected}
                              onClick={(event) => {
                                event.stopPropagation();

                                setSelectedTrendIndex((current) => {
                                  if (current === index) {
                                    setHoveredTrendIndex(null);
                                    return null;
                                  }

                                  return index;
                                });
                              }}
                              onMouseEnter={() =>
                                setHoveredTrendIndex(index)
                              }
                              onMouseLeave={() =>
                                setHoveredTrendIndex(null)
                              }
                              onFocus={() =>
                                setHoveredTrendIndex(index)
                              }
                              onBlur={() =>
                                setHoveredTrendIndex(null)
                              }
                              onKeyDown={(event) => {
                                if (
                                  event.key === 'Enter' ||
                                  event.key === ' '
                                ) {
                                  event.preventDefault();

                                  setSelectedTrendIndex((current) => {
                                    if (current === index) {
                                      setHoveredTrendIndex(null);
                                      return null;
                                    }

                                    return index;
                                  });
                                }

                                if (event.key === 'Escape') {
                                  setHoveredTrendIndex(null);
                                  setSelectedTrendIndex(null);
                                }
                              }}
                            >

                              {/* AREA KLIK */}
                              <circle
                                cx={point.x}
                                cy={point.y}
                                r="22"
                                fill="transparent"
                              />

                              {/* EFEK SAAT AKTIF */}
                              {isActive && (
                                <circle
                                  cx={point.x}
                                  cy={point.y}
                                  r="19"
                                  fill="#9333EA"
                                  opacity="0.13"
                                />
                              )}

                              {/* TITIK */}
                              <circle
                                cx={point.x}
                                cy={point.y}
                                r={isActive ? 11 : 8}
                                fill={
                                  isActive
                                    ? '#9333EA'
                                    : '#FFFFFF'
                                }
                                stroke="#9333EA"
                                strokeWidth="3.5"
                                style={{
                                  transition: 'all 200ms ease',
                                }}
                              />

                              {/* ANGKA DI ATAS TITIK */}
                              <text
                                x={point.x}
                                y={point.y - 27}
                                textAnchor="middle"
                                fontSize="25"
                                fontWeight="800"
                                fill="#7E22CE"
                              >
                                {point.value}
                              </text>

                            </g>
                          );
                        })}

                        {/* TOOLTIP SAAT HOVER ATAU KLIK */}
                        {activePoint && (
                          <g
                            className="chart-tooltip"
                            transform={`translate(${activePoint.x}, ${Math.max(
                              activePoint.y - 84,
                              4
                            )})`}
                            pointerEvents="none"
                          >

                            <rect
                              x="-110"
                              y="0"
                              width="220"
                              height="68"
                              rx="13"
                              fill="#581C87"
                              filter="url(#superAdminTrendShadow)"
                            />

                            <text
                              x="0"
                              y="27"
                              textAnchor="middle"
                              fontSize="17"
                              fontWeight="500"
                              fill="#E9D5FF"
                            >
                              {monthLabel(activePoint.periode)}
                            </text>

                            <text
                              x="0"
                              y="51"
                              textAnchor="middle"
                              fontSize="20"
                              fontWeight="800"
                              fill="#FFFFFF"
                            >
                              {activePoint.value} pelayanan
                            </text>

                          </g>
                        )}

                      </svg>

                    </div>

                    {/* LABEL BULAN */}
                    <div
                      className="mt-3 grid gap-1"
                      style={{
                        gridTemplateColumns: `repeat(${visibleTrends.length}, minmax(0, 1fr))`,
                      }}
                    >
                      {visibleTrends.map((item, index) => (
                        <button
                          key={item.periode}
                          type="button"
                          onClick={() => {
                            setSelectedTrendIndex((current) =>
                              current === index ? null : index
                            );
                          }}
                          onMouseEnter={() =>
                            setHoveredTrendIndex(index)
                          }
                          onMouseLeave={() =>
                            setHoveredTrendIndex(null)
                          }
                          className={`rounded-lg px-1 py-2 text-center text-xs transition-all duration-200 ${
                            activeTrendIndex === index
                              ? 'bg-purple-50 font-semibold text-purple-700'
                              : 'text-slate-400 hover:bg-slate-50'
                          }`}
                        >
                          {shortMonthNames[
                            Number(item.periode.slice(5, 7)) - 1
                          ]}
                        </button>
                      ))}
                    </div>

                    <p className="mt-1 text-center text-xs font-medium text-slate-400">
                      Tahun {visibleTrends[0]?.periode.slice(0, 4)}
                    </p>

                  </>
                );
              })()}
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-slate-500">
              {isLoading
                ? 'Memuat tren...'
                : 'Belum ada data pelayanan.'}
            </p>
          )}

          {/* KETERANGAN */}
          <div className="mt-5 flex min-h-[45px] items-center rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-500">

            <span className="mr-2 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-purple-100 text-[10px] font-bold text-purple-600">
              i
            </span>

            {activeTrend ? (
              <span className="font-medium text-purple-700">
                {monthLabel(activeTrend.periode)}:{' '}
                {activeTrend.jumlahPelayanan} pelayanan
              </span>
            ) : (
              <span>
                Data rekap diperbarui secara otomatis setelah kader menginput hasil pelayanan.
              </span>
            )}

          </div>

        </div>

      </section>

    </div>
  );
}

// KOMPONEN KARTU STATISTIK
function StatCard({
  title,
  value,
  percent,
  subtitle,
}: {
  title: string;
  value?: number;
  percent?: string;
  subtitle: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#8E3CCB] bg-white px-5 py-6 text-center shadow-xs">

      <p className="text-base font-bold text-[#8E3CCB]">
        {title}
      </p>

      <div className="mt-2 flex items-baseline justify-center gap-2">

        <h3 className="text-4xl font-extrabold tracking-tight text-[#8E3CCB]">
          {value ?? '—'}
        </h3>

        {percent && (
          <span className="text-xs font-semibold text-emerald-500">
            {percent}
          </span>
        )}

      </div>

      <p className="mt-1.5 text-xs font-medium text-slate-800">
        {subtitle}
      </p>

    </div>
  );
}