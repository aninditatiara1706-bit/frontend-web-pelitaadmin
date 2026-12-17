
'use client';

import { useEffect, useState } from 'react';
import {
  Pencil,
  Trash2,
  X,
  Save,
} from 'lucide-react';

import {
  apiRequest,
  Category,
  displayCategory,
  Participant,
} from '../../../lib/api';

type EditForm = {
  nama: string;
  nik: string;
  tanggalLahir: string;
  kategori: Category;
  noTelepon: string;
};

const categories: Array<{ label: string; value: Category | '' }> = [
  { label: 'Semua', value: '' },
  { label: 'Balita', value: 'BALITA' },
  { label: 'Ibu Hamil', value: 'IBU_HAMIL' },
  { label: 'Lansia', value: 'LANSIA' },
];

const initialForm: EditForm = {
  nama: '',
  nik: '',
  tanggalLahir: '',
  kategori: 'BALITA',
  noTelepon: '',
};

export default function DataPeserta() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category | ''>('');
  const [participants, setParticipants] = useState<Participant[]>([]);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  const [editing, setEditing] = useState<Participant | null>(null);
  const [deletingParticipant, setDeletingParticipant] =
    useState<Participant | null>(null);

  const [form, setForm] = useState<EditForm>(initialForm);
  const [refreshKey, setRefreshKey] = useState(0);

  // ==========================================
  // MEMUAT DATA PESERTA
  // ==========================================
  useEffect(() => {
    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setErrorMessage('');

      const query = new URLSearchParams({
        page: String(page),
        limit: '10',
      });

      if (searchTerm.trim()) {
        query.set('q', searchTerm.trim());
      }

      if (selectedCategory) {
        query.set('kategori', selectedCategory);
      }

      try {
        const response = await apiRequest<Participant[]>(
          `/peserta?${query}`,
          {
            signal: controller.signal,
          }
        );

        setParticipants(response.data);
        setTotal(response.meta?.total ?? response.data.length);
        setTotalPages(response.meta?.totalPages ?? 1);
      } catch (error) {
        if (controller.signal.aborted) return;

        setErrorMessage(
          error instanceof Error
            ? error.message
            : 'Gagal memuat peserta.'
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [page, searchTerm, selectedCategory, refreshKey]);

  // ==========================================
  // FILTER KATEGORI
  // ==========================================
  const setCategory = (category: Category | '') => {
    setSelectedCategory(category);
    setPage(1);
  };

  // ==========================================
  // BUKA MODAL EDIT
  // ==========================================
  function openEdit(participant: Participant) {
    setEditing(participant);

    setForm({
      nama: participant.nama,
      nik: participant.nik,
      tanggalLahir: participant.tanggalLahir.slice(0, 10),
      kategori: participant.kategori,
      noTelepon: participant.noTelepon ?? '',
    });

    setErrorMessage('');
    setNotice('');
  }

  // ==========================================
  // TUTUP MODAL EDIT
  // ==========================================
  function closeEdit() {
    if (isSaving) return;

    setEditing(null);
    setForm(initialForm);
  }

  // ==========================================
  // SIMPAN EDIT PESERTA
  // ==========================================
  async function saveEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!editing) return;

    setIsSaving(true);
    setErrorMessage('');
    setNotice('');

    try {
      await apiRequest<Participant>(
        `/peserta/${editing.id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            nama: form.nama.trim(),
            nik: form.nik.trim(),
            tanggalLahir: form.tanggalLahir,
            kategori: form.kategori,
            noTelepon: form.noTelepon.trim() || null,
          }),
        }
      );

      setEditing(null);
      setForm(initialForm);

      setNotice('Data peserta berhasil diperbarui.');
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Gagal memperbarui data peserta.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  // ==========================================
  // BUKA MODAL KONFIRMASI HAPUS
  // ==========================================
  function deleteParticipant(participant: Participant) {
    setDeletingParticipant(participant);
    setErrorMessage('');
    setNotice('');
  }

  // ==========================================
  // TUTUP MODAL HAPUS
  // ==========================================
  function closeDelete() {
    if (isDeleting) return;

    setDeletingParticipant(null);
  }

  // ==========================================
  // KONFIRMASI HAPUS PESERTA
  // ==========================================
  async function confirmDelete() {
    if (!deletingParticipant) return;

    setIsDeleting(true);
    setErrorMessage('');
    setNotice('');

    try {
      await apiRequest<null>(
        `/peserta/${deletingParticipant.id}`,
        {
          method: 'DELETE',
        }
      );

      setDeletingParticipant(null);
      setNotice('Data peserta berhasil dihapus.');

      // Jika data terakhir di halaman tersebut dihapus,
      // kembali ke halaman sebelumnya.
      if (participants.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Gagal menghapus data peserta.'
      );
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="w-full font-sans text-gray-800">
      <main className="min-h-screen bg-white p-4 sm:p-6 lg:p-8">

        {/* HEADER */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Data Peserta
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Data peserta yang tersimpan di sistem Posyandu.
          </p>
        </header>

        {/* NOTIFIKASI BERHASIL */}
        {notice && (
          <div
            role="status"
            className="mb-4 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice('')}
              className="ml-3 rounded-lg p-1 hover:bg-green-100"
              aria-label="Tutup notifikasi"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* NOTIFIKASI ERROR */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <span>{errorMessage}</span>

            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="ml-3 rounded-lg p-1 hover:bg-red-100"
              aria-label="Tutup pesan error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* PENCARIAN */}
        <div className="mb-5 max-w-md">
          <label htmlFor="participant-search" className="sr-only">
            Cari nama atau NIK
          </label>

          <input
            id="participant-search"
            type="search"
            placeholder="Cari nama atau NIK..."
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
          />
        </div>

        {/* FILTER KATEGORI */}
        <div className="mb-6 flex flex-wrap gap-3">
          {categories.map(({ label, value }) => (
            <button
              key={label}
              type="button"
              onClick={() => setCategory(value)}
              className={`rounded-xl px-5 py-2 text-sm font-bold shadow-sm transition ${
                selectedCategory === value
                  ? 'border border-purple-400 bg-purple-100 text-purple-900'
                  : 'bg-gradient-to-r from-[#7E3AF2] to-[#E14ECA] text-white hover:opacity-90'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* TABEL PESERTA */}
        <div className="overflow-x-auto rounded-2xl border border-gray-300 shadow-sm">
          <table className="w-full min-w-[850px] border-collapse text-left">

            <thead>
              <tr className="bg-gradient-to-r from-[#7E3AF2] to-[#E14ECA] text-sm font-bold text-white">

                <th className="w-16 border-r border-purple-400/30 px-5 py-3.5 text-center">
                  No
                </th>

                <th className="border-r border-purple-400/30 px-5 py-3.5">
                  Nama
                </th>

                <th className="border-r border-purple-400/30 px-5 py-3.5">
                  Kategori
                </th>

                <th className="border-r border-purple-400/30 px-5 py-3.5">
                  Tanggal Lahir
                </th>

                <th className="border-r border-purple-400/30 px-5 py-3.5">
                  No HP
                </th>

                <th className="w-28 px-5 py-3.5 text-center">
                  Aksi
                </th>

              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200 text-sm font-medium text-gray-800">

              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-gray-500"
                  >
                    Memuat data peserta...
                  </td>
                </tr>

              ) : participants.length ? (

                participants.map((participant, index) => (
                  <tr
                    key={participant.id}
                    className="transition-colors hover:bg-purple-50/50"
                  >

                    <td className="border-r border-gray-200 px-5 py-4 text-center">
                      {(page - 1) * 10 + index + 1}
                    </td>

                    <td className="border-r border-gray-200 px-5 py-4">
                      <div className="font-semibold">
                        {participant.nama}
                      </div>

                      <div className="mt-0.5 text-xs text-gray-500">
                        NIK {participant.nik}
                      </div>
                    </td>

                    <td className="border-r border-gray-200 px-5 py-4">
                      {displayCategory(participant.kategori)}
                    </td>

                    <td className="border-r border-gray-200 px-5 py-4">
                      {new Intl.DateTimeFormat('id-ID', {
                        dateStyle: 'long',
                      }).format(
                        new Date(
                          `${participant.tanggalLahir.slice(0, 10)}T00:00:00`
                        )
                      )}
                    </td>

                    <td className="border-r border-gray-200 px-5 py-4">
                      {participant.noTelepon || '—'}
                    </td>

                    {/* KOLOM AKSI */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-3">

                        {/* EDIT */}
                        <button
                          type="button"
                          title="Edit peserta"
                          onClick={() => openEdit(participant)}
                          className="rounded-lg p-2 text-purple-700 transition hover:bg-purple-100 hover:text-purple-900"
                        >
                          <Pencil size={18} />
                        </button>

                        {/* HAPUS */}
                        <button
                          type="button"
                          title="Hapus peserta"
                          onClick={() => deleteParticipant(participant)}
                          className="rounded-lg p-2 text-pink-600 transition hover:bg-pink-100 hover:text-pink-700"
                        >
                          <Trash2 size={18} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td
                    colSpan={6}
                    className="py-8 text-center text-gray-500"
                  >
                    Data peserta tidak ditemukan.
                  </td>
                </tr>

              )}

            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="mt-4 flex flex-col gap-3 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">

          <span>
            Menampilkan {participants.length} dari {total} peserta
          </span>

          <div className="flex items-center gap-3">

            <button
              type="button"
              disabled={page <= 1 || isLoading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-lg border border-gray-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Sebelumnya
            </button>

            <span>
              Halaman {page} dari {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || isLoading}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="rounded-lg border border-gray-300 px-3 py-2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya
            </button>

          </div>
        </div>

        {/* ======================================
            MODAL EDIT PESERTA
        ====================================== */}
        {editing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">

            <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">

              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">

                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    Edit Data Peserta
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Perbarui informasi peserta Posyandu.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeEdit}
                  disabled={isSaving}
                  className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                >
                  <X size={20} />
                </button>

              </div>

              <form onSubmit={saveEdit} className="space-y-4 p-6">

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Nama Peserta
                  </label>

                  <input
                    required
                    value={form.nama}
                    onChange={(event) =>
                      setForm({ ...form, nama: event.target.value })
                    }
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    NIK
                  </label>

                  <input
                    required
                    maxLength={16}
                    value={form.nik}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        nik: event.target.value.replace(/\D/g, ''),
                      })
                    }
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Tanggal Lahir
                  </label>

                  <input
                    required
                    type="date"
                    value={form.tanggalLahir}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        tanggalLahir: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    Kategori
                  </label>

                  <select
                    required
                    value={form.kategori}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        kategori: event.target.value as Category,
                      })
                    }
                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  >
                    <option value="BALITA">Balita</option>
                    <option value="IBU_HAMIL">Ibu Hamil</option>
                    <option value="LANSIA">Lansia</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-gray-700">
                    No HP
                  </label>

                  <input
                    value={form.noTelepon}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        noTelepon: event.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
                  />
                </div>

                <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">

                  <button
                    type="button"
                    onClick={closeEdit}
                    disabled={isSaving}
                    className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#7E3AF2] to-[#E14ECA] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Save size={16} />
                    {isSaving ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>

                </div>

              </form>
            </div>
          </div>
        )}

        {/* ======================================
            MODAL KONFIRMASI HAPUS PESERTA
        ====================================== */}
        {deletingParticipant && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget &&
                !isDeleting
              ) {
                closeDelete();
              }
            }}
          >

            <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white bg-white shadow-2xl">

              {/* IKON */}
              <div className="flex justify-center pt-7">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-50">
                  <Trash2
                    size={29}
                    className="text-rose-600"
                  />
                </div>
              </div>

              {/* JUDUL DAN PESAN */}
              <div className="px-6 pb-5 pt-4 text-center">

                <h2 className="text-xl font-bold text-slate-800">
                  Hapus Data Peserta?
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  Apakah kamu yakin ingin menghapus data peserta
                  {' '}
                  <span className="font-bold text-slate-800">
                    {deletingParticipant.nama}
                  </span>
                  ?
                </p>

                <p className="mt-2 text-xs text-rose-500">
                  Data yang sudah dihapus tidak dapat dikembalikan.
                </p>

              </div>

              {/* TOMBOL */}
              <div className="flex gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={closeDelete}
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={confirmDelete}
                  className="flex-1 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
                </button>

              </div>

            </div>
          </div>
        )}

      </main>
    </div>
  );
}
