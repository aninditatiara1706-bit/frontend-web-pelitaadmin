
'use client';

import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import ParticipantAvatar from '../../../components/ParticipantAvatar';
import {
  apiRequest,
  Examination,
  QueueRecord,
  displayCategory,
} from '../../../lib/api';

type CategoryKey = 'BALITA' | 'IBU_HAMIL' | 'LANSIA';
type QueueStatus = QueueRecord['status'];

type StoredDetailPayload = {
  queue?: QueueRecord;
  categoryKey?: CategoryKey;
  form?: Record<string, string>;
  examination?: Record<string, unknown>;
};

type HasilPemeriksaanProps = {
  id?: string;
};

const VALID_QUEUE_STATUSES: QueueStatus[] = [
  'SELESAI',
  'MENUNGGU',
  'DIPERIKSA',
  'BATAL',
];

function normalizeQueueStatus(rawStatus: unknown): QueueStatus {
  const normalized = String(rawStatus ?? 'SELESAI').toUpperCase();

  if (VALID_QUEUE_STATUSES.includes(normalized as QueueStatus)) {
    return normalized as QueueStatus;
  }

  return 'SELESAI';
}

function resolveCategoryKey(rawCategory?: string): CategoryKey {
  const normalized = (rawCategory ?? '')
    .toUpperCase()
    .replace(/[\s-]+/g, '_');

  if (normalized.includes('IBU') || normalized.includes('HAMIL')) {
    return 'IBU_HAMIL';
  }

  if (normalized.includes('LANSIA')) {
    return 'LANSIA';
  }

  return 'BALITA';
}

function resolveBackendBaseUrl(): string {
  const envUrl =
    process.env.NEXT_PUBLIC_API_URL ||
    process.env.NEXT_PUBLIC_BACKEND_URL ||
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    '';

  if (envUrl) {
    return envUrl.replace(/\/api\/?$/, '').replace(/\/+$/, '');
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }

  return 'http://localhost:4000';
}

function resolveAvatarUrl(...sources: Array<unknown>): string {
  const candidateKeys = [
    'avatar',
    'avatarUrl',
    'avatar_url',
    'foto',
    'fotoUrl',
    'foto_url',
    'fotoProfil',
    'image',
    'imageUrl',
  ];

  for (const src of sources) {
    if (!src) continue;

    if (typeof src === 'string') {
      const trimmed = src.trim();

      if (!trimmed) continue;

      if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) {
        return trimmed;
      }

      const base = resolveBackendBaseUrl();
      return `${base}/${trimmed.replace(/^\/+/, '')}`;
    }

    if (typeof src === 'object') {
      const obj = src as Record<string, unknown>;

      for (const key of candidateKeys) {
        const val = obj[key];

        if (typeof val === 'string' && val.trim()) {
          return resolveAvatarUrl(val);
        }
      }
    }
  }

  return '';
}

function ParticipantPhoto({
  name,
  avatarUrl,
  size = 52,
}: {
  name: string;
  avatarUrl: string;
  size?: number;
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  if (avatarUrl && !imgError) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        width={size}
        height={size}
        onError={() => setImgError(true)}
        style={{ width: size, height: size }}
        className="shrink-0 rounded-full border border-slate-200 object-cover"
      />
    );
  }

  return <ParticipantAvatar name={name} size={size} />;
}

function formatSubtitle(
  queue: QueueRecord,
  categoryKey: CategoryKey,
): string {
  const label =
    displayCategory(queue.peserta.kategori) ||
    (categoryKey === 'IBU_HAMIL'
      ? 'Ibu Hamil'
      : categoryKey === 'LANSIA'
        ? 'Lansia'
        : 'Balita');

  const peserta = queue.peserta as Record<string, unknown>;

  const ageText =
    typeof peserta.usiaLabel === 'string' && peserta.usiaLabel.trim()
      ? peserta.usiaLabel
      : typeof peserta.usia === 'number'
        ? categoryKey === 'IBU_HAMIL'
          ? `${peserta.usia} Minggu`
          : `${peserta.usia} Tahun`
        : '';

  return ageText ? `${label} - ${ageText}` : label;
}

// ==========================================
// HELPER MENAMPILKAN NILAI
// ==========================================

function getText(
  form: Record<string, string>,
  examination: Record<string, unknown>,
  formKey: string,
  dbKey: string,
): string {
  const formValue = form[formKey];

  if (formValue != null && String(formValue).trim() !== '') {
    return String(formValue);
  }

  const dbValue = examination[dbKey];

  if (dbValue == null || String(dbValue).trim() === '') {
    return '';
  }

  return String(dbValue);
}

function getBloodPressure(
  form: Record<string, string>,
  examination: Record<string, unknown>,
): string {
  if (form.bloodPressure?.trim()) {
    return form.bloodPressure;
  }

  const systolic = examination.tekananSistolik;
  const diastolic = examination.tekananDiastolik;

  if (systolic != null && diastolic != null) {
    return `${systolic}/${diastolic}`;
  }

  return '';
}

function getBooleanText(value: unknown): string {
  if (value === true) return 'Ya';
  if (value === false) return 'Tidak';
  return '-';
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-2 last:border-0">
      <span className="text-xs text-slate-600">{label}</span>
      <span className="text-right text-xs font-semibold text-slate-900">
        {value || '-'}
      </span>
    </div>
  );
}

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-5">
      <h3 className="mb-2 text-sm font-bold text-slate-900">
        {title}
      </h3>
      <div>{children}</div>
    </div>
  );
}

// ==========================================
// KOMPONEN UTAMA
// ==========================================

function HasilPemeriksaanContent({
  id: propId,
}: HasilPemeriksaanProps) {
  const params = useParams<{ id?: string }>();
  const searchParams = useSearchParams();

  const recordId = propId ?? params?.id ?? '';
  const queryPesertaId = searchParams?.get('pesertaId') ?? '';
  const queryJadwalId = searchParams?.get('jadwalId') ?? '';
  const queryExamId = searchParams?.get('examId') ?? recordId;

  const [queue, setQueue] = useState<QueueRecord | null>(null);
  const [examination, setExamination] = useState<
    Record<string, unknown>
  >({});
  const [formData, setFormData] = useState<
    Record<string, string>
  >({});
  const [isLoading, setIsLoading] = useState(true);

  // ==========================================
  // MEMUAT DATA HASIL PEMERIKSAAN
  // ==========================================

  useEffect(() => {
    let active = true;

    async function load() {
      if (!recordId) {
        if (active) setIsLoading(false);
        return;
      }

      let cached: StoredDetailPayload | null = null;

      if (typeof window !== 'undefined') {
        const candidateKeys = [
          `hasil-pemeriksaan:${recordId}`,
          queryExamId
            ? `hasil-pemeriksaan:${queryExamId}`
            : '',
          queryPesertaId && queryJadwalId
            ? `hasil-pemeriksaan:${queryPesertaId}:${queryJadwalId}`
            : '',
        ].filter(Boolean);

        for (const key of candidateKeys) {
          const raw = window.sessionStorage.getItem(key);

          if (!raw) continue;

          try {
            const parsed = JSON.parse(
              raw,
            ) as StoredDetailPayload;

            if (parsed?.queue) {
              cached = parsed;
              break;
            }
          } catch {
            // Abaikan cache yang tidak valid.
          }
        }
      }

      if (cached?.queue) {
        if (!active) return;

        setQueue({
          ...cached.queue,
          tanggal:
            cached.queue.tanggal ??
            new Date().toISOString(),
          status: normalizeQueueStatus(
            cached.queue.status,
          ),
        });

        setFormData(cached.form ?? {});
        setExamination(cached.examination ?? {});
        setIsLoading(false);
        return;
      }

      try {
        if (queryPesertaId && queryJadwalId) {
          const listRes = await apiRequest<Examination[]>(
            `/pemeriksaan?pesertaId=${encodeURIComponent(
              queryPesertaId,
            )}&jadwalId=${encodeURIComponent(
              queryJadwalId,
            )}`,
          );

          const list = Array.isArray(listRes.data)
            ? listRes.data
            : [];

          const matched =
            list.find(
              (row) =>
                String(row.id) === String(queryExamId),
            ) ??
            list.find(
              (row) =>
                String(row.id) === String(recordId),
            ) ??
            list[0];

          if (matched && active) {
            const rawExam = matched as Record<
              string,
              unknown
            >;

            const pesertaObj = (
              rawExam.peserta ?? {}
            ) as Record<string, unknown>;

            const jadwalObj = (
              rawExam.jadwal ?? {}
            ) as Record<string, unknown>;

            const builtQueue: QueueRecord = {
              id: String(rawExam.antreanId ?? recordId),
              pesertaId: String(
                rawExam.pesertaId ?? queryPesertaId,
              ),
              jadwalId: String(
                rawExam.jadwalId ?? queryJadwalId,
              ),
              noAntrean: Number(
                rawExam.noAntrean ?? 0,
              ),
              tanggal: String(
                rawExam.tanggalPemeriksaan ??
                  rawExam.tanggal ??
                  new Date().toISOString(),
              ),
              status: normalizeQueueStatus(
                rawExam.statusPemeriksaan ?? rawExam.status,
              ),
              peserta: pesertaObj as QueueRecord['peserta'],
              jadwal: jadwalObj as QueueRecord['jadwal'],
            };

            setQueue(builtQueue);
            setExamination(rawExam);
            setFormData({});

            window.sessionStorage.setItem(
              `hasil-pemeriksaan:${recordId}`,
              JSON.stringify({
                queue: builtQueue,
                examination: rawExam,
              }),
            );

            return;
          }
        }

        if (active) setQueue(null);
      } catch {
        if (active) setQueue(null);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [
    recordId,
    queryPesertaId,
    queryJadwalId,
    queryExamId,
  ]);

  // ==========================================
  // HAPUS CACHE KETIKA KEMBALI
  // ==========================================

  const clearCachedResult = () => {
    if (typeof window === 'undefined') return;

    if (recordId) {
      window.sessionStorage.removeItem(
        `hasil-pemeriksaan:${recordId}`,
      );
    }

    if (queryExamId) {
      window.sessionStorage.removeItem(
        `hasil-pemeriksaan:${queryExamId}`,
      );
    }

    if (queue?.id) {
      window.sessionStorage.removeItem(
        `hasil-pemeriksaan:${queue.id}`,
      );
    }

    if (queryPesertaId && queryJadwalId) {
      window.sessionStorage.removeItem(
        `hasil-pemeriksaan:${queryPesertaId}:${queryJadwalId}`,
      );
    }
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#FAF9FC] p-8 text-center text-sm text-slate-500">
        Memuat hasil pemeriksaan...
      </main>
    );
  }

  // ==========================================
  // DATA TIDAK DITEMUKAN
  // ==========================================

  if (!queue) {
    return (
      <main className="min-h-screen bg-[#FAF9FC] px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-lg font-bold text-slate-900">
            Data hasil pemeriksaan tidak ditemukan
          </h1>

          <Link
            href={
              queryPesertaId
                ? '/rekapitulasi'
                : '/pendaftaran-antrean'
            }
            className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-[#7E3AF2] to-[#C44ED7] px-6 text-sm font-bold text-white"
          >
            {queryPesertaId
              ? 'Kembali ke rekapitulasi'
              : 'Kembali ke antrean'}
          </Link>
        </div>
      </main>
    );
  }

  // ==========================================
  // MENGAMBIL SELURUH FIELD
  // ==========================================

  const categoryKey = resolveCategoryKey(
    queue.peserta.kategori,
  );

  const avatarUrl = resolveAvatarUrl(
    queue.peserta,
    examination,
    queue,
  );

  const weight = getText(
    formData,
    examination,
    'weight',
    'beratBadan',
  );

  const height = getText(
    formData,
    examination,
    'height',
    'tinggiBadan',
  );

  const headCircumference = getText(
    formData,
    examination,
    'headCircumference',
    'lingkarKepala',
  );

  const growthStatus = getText(
    formData,
    examination,
    'growthStatus',
    'statusPertumbuhan',
  );

  const bloodPressure = getBloodPressure(
    formData,
    examination,
  );

  const gestationalAge = getText(
    formData,
    examination,
    'gestationalAge',
    'usiaKehamilan',
  );

  const lila = getText(
    formData,
    examination,
    'lila',
    'lingkarLenganAtas',
  );

  const immunizationType = getText(
    formData,
    examination,
    'immunizationType',
    'jenisVaksin',
  );

  const immunizationDose = getText(
    formData,
    examination,
    'immunizationDose',
    'dosisKe',
  );

  const ttImmunization = getText(
    formData,
    examination,
    'ttImmunization',
    'imunisasiTT',
  );

  const ttdSupplement = getText(
    formData,
    examination,
    'ttdSupplement',
    'jumlahTTD',
  );

  const pmt =
    formData.pmt === 'true'
      ? 'Ya'
      : formData.pmt === 'false'
        ? 'Tidak'
        : getBooleanText(examination.pemberianPMT);

  const bloodSugar = getText(
    formData,
    examination,
    'bloodSugar',
    'gulaDarah',
  );

  const pulseRate = getText(
    formData,
    examination,
    'pulseRate',
    'denyutNadi',
  );

  const uricAcid = getText(
    formData,
    examination,
    'uricAcid',
    'asamUrat',
  );

  const chiefComplaint = getText(
    formData,
    examination,
    'chiefComplaint',
    'keluhanUtama',
  );

  const medicalHistory = getText(
    formData,
    examination,
    'medicalHistory',
    'riwayatPenyakit',
  );

  const notes =
    getText(
      formData,
      examination,
      'notes',
      'catatan',
    ) || '-';

  const statusBadgeText =
    growthStatus ||
    (categoryKey === 'BALITA'
      ? 'Belum diisi'
      : String(
          examination.statusPemeriksaan ?? 'Selesai',
        ));

  const backHref = queryPesertaId
    ? '/rekapitulasi'
    : '/pendaftaran-antrean';

  // ==========================================
  // TAMPILAN HASIL PEMERIKSAAN
  // ==========================================

  return (
    <main className="min-h-screen bg-[#FAF9FC] px-4 py-6 sm:px-8">
      <div className="mx-auto max-w-4xl">

        <h1 className="text-lg font-bold text-slate-900">
          Hasil dan Catatan Pemeriksaan
        </h1>

        {/* KARTU PESERTA */}

        <section className="mt-4 flex items-center gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm">
          <ParticipantPhoto
            name={queue.peserta.nama}
            avatarUrl={avatarUrl}
            size={52}
          />

          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-slate-900">
              {queue.peserta.nama}
            </h2>

            <p className="text-xs text-slate-600">
              {formatSubtitle(queue, categoryKey)}
            </p>

            <p className="mt-0.5 text-[11px] text-slate-400">
              No Antrean A-{queue.noAntrean}
            </p>
          </div>
        </section>

        {/* HASIL PEMERIKSAAN */}

        <section className="mt-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">

          <h2 className="text-sm font-bold text-slate-900">
            Hasil Pemeriksaan
          </h2>

          {/* ================================== */}
          {/* BALITA */}
          {/* ================================== */}

          {categoryKey === 'BALITA' && (
            <>
              <DetailSection title="Hasil Pengukuran">
                <DetailRow
                  label="Berat Badan"
                  value={weight ? `${weight} kg` : '-'}
                />

                <DetailRow
                  label="Tinggi Badan"
                  value={height ? `${height} cm` : '-'}
                />

                <DetailRow
                  label="Lingkar Kepala"
                  value={
                    headCircumference
                      ? `${headCircumference} cm`
                      : '-'
                  }
                />

                <DetailRow
                  label="Status Pertumbuhan"
                  value={growthStatus}
                />
              </DetailSection>

              <DetailSection title="Pemberian Imunisasi">
                <DetailRow
                  label="Jenis Imunisasi"
                  value={immunizationType}
                />

                <DetailRow
                  label="Dosis ke-"
                  value={immunizationDose}
                />
              </DetailSection>
            </>
          )}

          {/* ================================== */}
          {/* IBU HAMIL */}
          {/* ================================== */}

          {categoryKey === 'IBU_HAMIL' && (
            <>
              <DetailSection title="Hasil Pengukuran">
                <DetailRow
                  label="Berat Badan"
                  value={weight ? `${weight} kg` : '-'}
                />

                <DetailRow
                  label="Tinggi Badan"
                  value={height ? `${height} cm` : '-'}
                />

                <DetailRow
                  label="Tekanan Darah"
                  value={
                    bloodPressure
                      ? `${bloodPressure} mmHg`
                      : '-'
                  }
                />

                <DetailRow
                  label="Usia Kehamilan"
                  value={
                    gestationalAge
                      ? `${gestationalAge} Minggu`
                      : '-'
                  }
                />

                <DetailRow
                  label="Lingkar Lengan Atas (LILA)"
                  value={lila ? `${lila} cm` : '-'}
                />
              </DetailSection>

              <DetailSection title="Suplementasi dan Pelayanan">
                <DetailRow
                  label="Imunisasi TT"
                  value={ttImmunization}
                />

                <DetailRow
                  label="Jumlah Tablet Tambah Darah (TTD)"
                  value={ttdSupplement}
                />

                <DetailRow
                  label="Pemberian PMT"
                  value={pmt}
                />
              </DetailSection>
            </>
          )}

          {/* ================================== */}
          {/* LANSIA */}
          {/* ================================== */}

          {categoryKey === 'LANSIA' && (
            <>
              <DetailSection title="Hasil Pengukuran">
                <DetailRow
                  label="Tekanan Darah"
                  value={
                    bloodPressure
                      ? `${bloodPressure} mmHg`
                      : '-'
                  }
                />

                <DetailRow
                  label="Berat Badan"
                  value={weight ? `${weight} kg` : '-'}
                />

                <DetailRow
                  label="Gula Darah"
                  value={
                    bloodSugar
                      ? `${bloodSugar} mg/dL`
                      : '-'
                  }
                />

                <DetailRow
                  label="Denyut Nadi"
                  value={
                    pulseRate
                      ? `${pulseRate} kali/menit`
                      : '-'
                  }
                />

                <DetailRow
                  label="Asam Urat"
                  value={
                    uricAcid
                      ? `${uricAcid} mg/dL`
                      : '-'
                  }
                />
              </DetailSection>

              <DetailSection title="Skrining Kesehatan">
                <DetailRow
                  label="Keluhan Utama"
                  value={chiefComplaint}
                />

                <DetailRow
                  label="Riwayat Penyakit"
                  value={medicalHistory}
                />
              </DetailSection>
            </>
          )}

          {/* STATUS */}

          <div className="mt-6 border-t border-slate-100 pt-4">
            <p className="text-xs font-bold text-slate-900">
              Status Pemeriksaan
            </p>

            <span className="mt-2 inline-flex rounded-full bg-[#84D668] px-4 py-1 text-xs font-semibold text-white">
              {String(
                examination.statusPemeriksaan ?? 'SELESAI',
              )}
            </span>
          </div>
        </section>

        {/* CATATAN */}

        <section className="mt-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-sm font-bold text-slate-900">
            Catatan Pemeriksaan
          </h2>

          <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-slate-700">
            {notes}
          </p>
        </section>

        {/* TOMBOL KEMBALI */}

        <div className="mt-6 flex justify-end">
          <Link
            href={backHref}
            onClick={clearCachedResult}
            className="inline-flex h-11 min-w-[180px] items-center justify-center rounded-xl bg-gradient-to-r from-[#7E3AF2] to-[#C44ED7] px-6 text-sm font-bold text-white shadow-sm transition hover:opacity-95"
          >
            Kembali
          </Link>
        </div>
      </div>
    </main>
  );
}

// ==========================================
// EXPORT KOMPONEN
// ==========================================

export default function HasilPemeriksaan(
  props: HasilPemeriksaanProps,
) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#FAF9FC] p-8 text-center text-sm text-slate-500">
          Memuat hasil pemeriksaan...
        </main>
      }
    >
      <HasilPemeriksaanContent {...props} />
    </Suspense>
  );
}
