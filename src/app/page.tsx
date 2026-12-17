
import Link from 'next/link';
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  HeartPulse,
  ShieldCheck,
  UserRound,
  UsersRound,
} from 'lucide-react';

const features = [
  {
    icon: UsersRound,
    title: 'Data peserta',
    description: 'Pencatatan peserta yang mudah dicari.',
  },
  {
    icon: CalendarDays,
    title: 'Jadwal kegiatan',
    description: 'Agenda Posyandu tersusun rapi.',
  },
  {
    icon: ClipboardCheck,
    title: 'Catatan pemeriksaan',
    description: 'Riwayat layanan tercatat dalam satu tempat.',
  },
];

export default function HomePage() {
  return (
    <main className="relative isolate min-h-screen overflow-x-hidden bg-[#f8f3fb] px-6 py-6 sm:px-10 lg:px-0 lg:py-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute inset-0 bg-[linear-gradient(135deg,#f8f2fc_0%,#f0e7f7_48%,#fcf0f7_100%)]" />
        <div className="pelita-home-wash absolute -right-[10rem] -top-[14rem] h-[52rem] w-[52rem] rounded-full" />
        <div className="pelita-home-wash-secondary absolute -bottom-[18rem] -left-[14rem] h-[46rem] w-[46rem] rounded-full" />
        <div className="pelita-grain absolute inset-0 opacity-[0.16]" />
      </div>

      <section className="relative mx-auto grid min-h-[calc(100vh-3rem)] w-full max-w-[1280px] items-center gap-12 px-0 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-12 lg:px-12">
        <div className="min-w-0">
          <p className="pelita-eyebrow-enter mb-5 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.17em] text-[#76558a] sm:text-sm">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-[#a98bb9]"
            />
            Sistem informasi Posyandu
          </p>

          <h1 className="pelita-hero-title max-w-[11ch] text-[clamp(3.2rem,7vw,6rem)] font-extrabold leading-[0.98] tracking-[-0.055em] text-[#2b2033]">
            <span
              className="pelita-title-line block"
              style={{ animationDelay: '80ms' }}
            >
              Pelayanan
            </span>
            <span
              className="pelita-title-line block"
              style={{ animationDelay: '190ms' }}
            >
              Posyandu
            </span>
            <span className="pelita-title-accent mt-4 block max-w-[13ch] text-[0.62em] font-bold leading-[1.16] tracking-[-0.035em]">
              Lebih tertata, lebih dekat.
            </span>
          </h1>

          <div aria-hidden="true" className="pelita-vitality-mark">
            <span className="pelita-vitality-icon">
              <HeartPulse size={18} strokeWidth={2} />
            </span>
            <svg
              className="pelita-vitality-svg"
              viewBox="0 0 210 38"
              fill="none"
            >
              <path
                className="pelita-vitality-track"
                d="M2 20h42l10 0 8-13 10 25 12-20 8 8h35l8 0 8-15 10 29 11-19 8 5h36"
              />
              <path
                className="pelita-vitality-trace"
                pathLength={100}
                d="M2 20h42l10 0 8-13 10 25 12-20 8 8h35l8 0 8-15 10 29 11-19 8 5h36"
              />
            </svg>
          </div>

          <p className="pelita-copy-enter mt-6 max-w-[530px] text-base leading-8 text-[#665d6d] sm:text-lg">
            PELITA membantu pengelolaan data peserta, jadwal kegiatan,
            antrean, dan catatan pemeriksaan dalam satu tempat.
          </p>

          <details className="pelita-details-enter group mt-9 w-full max-w-[510px]">
            <summary className="pelita-login-summary relative isolate flex min-h-[78px] cursor-pointer list-none items-center justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-[#7138e8] to-[#bd43cf] px-5 text-white shadow-[0_14px_34px_rgba(103,45,150,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_rgba(103,45,150,0.27)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200 sm:px-6 [&::-webkit-details-marker]:hidden">
              <span className="flex min-w-0 items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/25">
                  <UserRound
                    aria-hidden="true"
                    size={21}
                    strokeWidth={1.8}
                  />
                </span>
                <span className="text-left">
                  <span className="block text-lg font-semibold tracking-tight sm:text-xl">
                    Masuk
                  </span>
                  <span className="mt-1 block text-xs text-white/80 sm:text-sm">
                    Pilih peran untuk melanjutkan
                  </span>
                </span>
              </span>
              <ChevronDown
                aria-hidden="true"
                className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180"
              />
            </summary>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <Link
                href="/login?role=ADMIN"
                className="pelita-role-card group/role flex min-h-[116px] items-center gap-3 rounded-2xl border border-[#e9e0ef] bg-white px-4 py-4 text-[#493c52] transition-all duration-300 hover:-translate-y-1 hover:border-[#cdb6dc] hover:shadow-[0_14px_30px_rgba(96,55,125,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3edf8] text-[#74479a]">
                  <ShieldCheck
                    aria-hidden="true"
                    size={19}
                    strokeWidth={1.8}
                  />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">Admin</span>
                  <span className="mt-1 block text-sm leading-5 text-[#817887]">
                    Administrasi dan operasional sistem
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="ml-auto h-4 w-4 shrink-0 text-[#8b6ca2] transition-transform group-hover/role:translate-x-1"
                />
              </Link>

              <Link
                href="/login?role=SUPER_ADMIN"
                className="pelita-role-card group/role flex min-h-[116px] items-center gap-3 rounded-2xl border border-[#e9e0ef] bg-white px-4 py-4 text-[#493c52] transition-all duration-300 hover:-translate-y-1 hover:border-[#cdb6dc] hover:shadow-[0_14px_30px_rgba(96,55,125,0.12)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f3edf8] text-[#74479a]">
                  <UsersRound
                    aria-hidden="true"
                    size={19}
                    strokeWidth={1.8}
                  />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold">Super Admin</span>
                  <span className="mt-1 block text-sm leading-5 text-[#817887]">
                    Kelola akun dan rekapitulasi
                  </span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  className="ml-auto h-4 w-4 shrink-0 text-[#8b6ca2] transition-transform group-hover/role:translate-x-1"
                />
              </Link>
            </div>
          </details>

          <a
            href="#fitur"
            className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#694282] underline decoration-[#cbb7d7] underline-offset-4 transition-colors hover:text-[#48295d]"
          >
            Kenali fitur PELITA
            <ArrowRight aria-hidden="true" size={15} />
          </a>
        </div>

        <aside
          aria-label="Fitur layanan Posyandu"
          className="relative mx-auto w-full min-w-0 max-w-[420px] lg:justify-self-end"
        >
          <div className="pelita-feature-card rounded-[28px] border border-[#e9e2ed] bg-white p-6 shadow-[0_22px_60px_rgba(49,31,62,0.08)] sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#805996]">
              Fitur utama
            </p>
            <h2 className="mt-3 max-w-[15ch] text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#30243a] sm:text-[1.75rem]">
              Layanan dalam satu alur
            </h2>

            <div className="relative mt-6">
              <span
                aria-hidden="true"
                className="pelita-care-flow absolute bottom-8 left-[21px] top-8 w-0.5 rounded-full"
              />
              <ul className="divide-y divide-[#eee9f1]">
                {features.map(({ icon: Icon, title, description }) => (
                  <li
                    key={title}
                    className="pelita-feature-item relative flex items-center gap-4 py-5 first:pt-2 last:pb-2"
                  >
                    <span className="pelita-feature-icon relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#744b91] ring-1 ring-inset ring-[#eee6f3]">
                      <Icon
                        aria-hidden="true"
                        size={20}
                        strokeWidth={1.8}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-[#413548]">
                        {title}
                      </span>
                      <span className="mt-1 block text-sm leading-5 text-[#817887]">
                        {description}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 border-t border-[#eee9f1] pt-5 text-sm leading-6 text-[#716977]">
              Pencatatan yang rapi untuk kegiatan Posyandu sehari-hari.
            </div>
          </div>
        </aside>
      </section>

      <section
        id="fitur"
        className="mx-auto max-w-[1000px] scroll-mt-8 px-6 py-16 sm:px-10 lg:px-16"
      >
        <p className="text-xs font-semibold uppercase tracking-[0.17em] text-[#805996]">
          Tentang PELITA
        </p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#30243a] sm:text-3xl">
          Layanan Posyandu dalam satu tempat
        </h2>
        <p className="mt-3 max-w-2xl text-base leading-7 text-[#716977]">
          PELITA membantu pencatatan dan pengelolaan informasi pelayanan
          Posyandu dengan lebih mudah.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {features.map(({ title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-[#e9e2ed] bg-white p-5"
            >
              <h3 className="font-semibold text-[#413548]">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#716977]">
                {description}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
