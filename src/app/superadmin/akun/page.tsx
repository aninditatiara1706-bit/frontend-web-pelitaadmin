
'use client';

import {
  FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { apiRequest } from '../../../lib/api';

import {
  Search,
  Plus,
  ShieldCheck,
  Users,
  Pencil,
  Trash2,
  X,
  Eye,
  EyeOff,
  UserRoundCog,
} from 'lucide-react';

type AccountRole = 'ADMIN' | 'SUPER_ADMIN';

type Account = {
  id: string;
  name: string;
  email: string;
  role: AccountRole;
  createdAt: string;
};

type AccountForm = {
  name: string;
  email: string;
  password: string;
  role: AccountRole;
};

type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const initialForm: AccountForm = {
  name: '',
  email: '',
  password: '',
  role: 'ADMIN',
};

function shortDate(value: string) {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

export default function KelolaAkunPage() {
  const [currentName, setCurrentName] = useState('');

  const [accounts, setAccounts] = useState<Account[]>([]);
  const [search, setSearch] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);

  const [form, setForm] = useState<AccountForm>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Mengambil identitas Super Admin yang sedang login
  useEffect(() => {
    let active = true;

    async function loadCurrentUser() {
      try {
        const result = await apiRequest<CurrentUser>('/auth/me');

        if (active) {
          setCurrentName(result.data.name);
        }
      } catch {
        if (active) {
          setCurrentName('Super Admin');
        }
      }
    }

    void loadCurrentUser();

    return () => {
      active = false;
    };
  }, []);

  // Mengambil daftar akun ADMIN dan SUPER_ADMIN
  const loadAccounts = useCallback(async () => {
    try {
      const result = await apiRequest<Account[]>('/admin/accounts');

      setAccounts(result.data);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Gagal memuat akun.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAccounts();
  }, [loadAccounts]);

  // Pencarian akun
  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');

    return accounts.filter((account) =>
      `${account.name} ${account.email}`
        .toLocaleLowerCase('id-ID')
        .includes(query),
    );
  }, [accounts, search]);

  // Statistik berdasarkan role
  const totalAccounts = accounts.length;

  const totalAdmin = accounts.filter(
    (account) => account.role === 'ADMIN',
  ).length;

  const totalSuperAdmin = accounts.filter(
    (account) => account.role === 'SUPER_ADMIN',
  ).length;

  // Membuka modal tambah akun
  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setShowPassword(false);
    setErrorMessage('');
    setIsModalOpen(true);
  }

  // Membuka modal edit akun
  function openEdit(account: Account) {
    setEditing(account);

    setForm({
      name: account.name,
      email: account.email,
      password: '',
      role: account.role,
    });

    setShowPassword(false);
    setErrorMessage('');
    setIsModalOpen(true);
  }

  // Menambah atau memperbarui akun
  async function saveAccount(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setErrorMessage('');
    setNotice('');
    setIsSaving(true);

    const body = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role,
      ...(form.password
        ? { password: form.password }
        : {}),
    };

    try {
      if (editing) {
        await apiRequest<Account>(
          `/admin/accounts/${editing.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(body),
          },
        );

        setNotice(
          `Akun ${form.role} berhasil diperbarui.`,
        );
      } else {
        await apiRequest<Account>(
          '/admin/accounts',
          {
            method: 'POST',
            body: JSON.stringify(body),
          },
        );

        setNotice(
          `Akun ${form.role} berhasil ditambahkan.`,
        );
      }

      setIsModalOpen(false);
      setForm(initialForm);

      await loadAccounts();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan akun.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  // Menghapus akun
  async function deleteAccount(account: Account) {
    const confirmed = window.confirm(
      `Hapus akun ${account.name} (${account.email})?`,
    );

    if (!confirmed) return;

    setErrorMessage('');
    setNotice('');

    try {
      await apiRequest<null>(
        `/admin/accounts/${account.id}`,
        {
          method: 'DELETE',
        },
      );

      setNotice(
        `Akun ${account.role} berhasil dihapus.`,
      );

      await loadAccounts();
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Gagal menghapus akun.',
      );
    }
  }

  return (
    <div className="-m-4 min-h-full bg-[#f4f6fb] p-4 sm:p-5 md:-m-6 md:p-6">

      <div className="mx-auto max-w-[1500px] space-y-5">

        {/* UCAPAN SELAMAT DATANG */}
        <section className="px-1 pt-1">
          <h1 className="text-xl font-bold text-gray-900">
  Selamat Datang, {currentName || 'Super Admin'}
</h1>
        </section>

        {/* HEADER KELOLA AKUN */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-5 shadow-[0_3px_14px_rgba(39,52,90,0.04)]">

          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-700">
              <UserRoundCog size={23} />
            </span>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                Kelola Akun
              </h2>

              <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                Kelola akun Admin dan Super Admin sistem PELITA.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-purple-600 px-5 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <Plus size={18} />
            Tambah Akun
          </button>
        </header>

        {/* NOTIFIKASI ERROR */}
        {errorMessage && !isModalOpen && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </p>
        )}

        {/* NOTIFIKASI BERHASIL */}
        {notice && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            {notice}
          </p>
        )}

        {/* KARTU STATISTIK */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

          <AccountStat
            title="Total Akun"
            value={totalAccounts}
            caption="Seluruh akun pengelola sistem"
            icon={Users}
            tone="violet"
          />

          <AccountStat
            title="Total Akun ADMIN"
            value={totalAdmin}
            caption="Akun dengan akses operasional"
            icon={ShieldCheck}
            tone="violet"
          />

          <AccountStat
            title="Total Akun SUPER_ADMIN"
            value={totalSuperAdmin}
            caption="Akun dengan akses pengelolaan"
            icon={ShieldCheck}
            tone="pink"
          />

        </section>

        {/* TABEL DAFTAR AKUN */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(39,52,90,0.035)]">

          {/* PENCARIAN */}
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">

            <label className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-400 focus-within:border-violet-300 focus-within:bg-white">

              <Search size={17} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Cari nama atau email..."
                className="min-w-0 flex-1 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />

            </label>
          </div>

          {/* ISI TABEL */}
          <div className="overflow-x-auto">

            <table className="w-full min-w-[740px] border-collapse text-left text-xs">

              <thead className="bg-violet-50 text-slate-700">
                <tr>
                  <th className="w-14 px-4 py-3 text-center font-semibold">
                    No.
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Nama
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Email
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Role
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Tanggal Dibuat
                  </th>

                  <th className="px-4 py-3 font-semibold">
                    Akses
                  </th>

                  <th className="px-4 py-3 text-center font-semibold">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 text-slate-700">

                {filteredAccounts.map((account, index) => (
                  <tr
                    key={account.id}
                    className="transition hover:bg-violet-50/40"
                  >

                    <td className="px-4 py-3 text-center text-slate-500">
                      {index + 1}
                    </td>

                    {/* NAMA */}
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2.5">

                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-fuchsia-100 font-bold text-violet-700">
                          {account.name.charAt(0).toUpperCase()}
                        </span>

                        <span className="font-semibold text-slate-800">
                          {account.name}
                        </span>

                      </span>
                    </td>

                    {/* EMAIL */}
                    <td className="px-4 py-3 text-slate-700">
                      {account.email}
                    </td>

                    {/* ROLE */}
                    <td className="px-4 py-3">

                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          account.role === 'SUPER_ADMIN'
                            ? 'bg-pink-100 text-pink-800'
                            : 'bg-violet-100 text-violet-800'
                        }`}
                      >
                        {account.role}
                      </span>

                    </td>

                    {/* TANGGAL */}
                    <td className="px-4 py-3 text-slate-600">
                      {shortDate(account.createdAt)}
                    </td>

                    {/* STATUS AKSES */}
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700">

                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                        Akses aktif
                      </span>
                    </td>

                    {/* AKSI */}
                    <td className="px-4 py-3">

                      <div className="flex justify-center gap-1">

                        <button
                          type="button"
                          aria-label={`Edit ${account.name}`}
                          onClick={() => openEdit(account)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-violet-700 transition hover:bg-violet-100"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          aria-label={`Hapus ${account.name}`}
                          onClick={() =>
                            void deleteAccount(account)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50"
                        >
                          <Trash2 size={15} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}

                {/* DATA KOSONG */}
                {!filteredAccounts.length && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-12 text-center text-slate-500"
                    >
                      {isLoading
                        ? 'Memuat akun...'
                        : accounts.length
                          ? 'Tidak ada akun yang cocok dengan pencarian.'
                          : 'Belum ada akun pengelola.'}
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>

          {/* FOOTER TABEL */}
          <div className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500">
            Menampilkan {filteredAccounts.length} dari {accounts.length} akun
          </div>

        </section>
      </div>

      {/* MODAL TAMBAH DAN EDIT AKUN */}
      {isModalOpen && (

        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >

          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-dialog-title"
            className="my-auto w-full max-w-xl rounded-2xl border border-white/80 bg-white p-5 shadow-2xl sm:p-6"
          >

            {/* JUDUL MODAL */}
            <header className="mb-5 flex items-start justify-between gap-4">

              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet-600">
                  Administrasi PELITA
                </span>

                <h2
                  id="account-dialog-title"
                  className="mt-1 text-lg font-bold text-slate-900"
                >
                  {editing
                    ? 'Edit Akun'
                    : 'Tambah Akun'}
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Lengkapi informasi akun pengelola sistem.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X size={17} />
              </button>

            </header>

            {/* FORM */}
            <form
              onSubmit={saveAccount}
              className="space-y-4"
            >

              {/* NAMA */}
              <label className="block text-xs font-semibold text-slate-700">

                Nama lengkap

                <input
                  required
                  minLength={2}
                  maxLength={120}
                  value={form.name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      name: event.target.value,
                    })
                  }
                  placeholder="Masukkan nama lengkap"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />

              </label>

              {/* EMAIL */}
              <label className="block text-xs font-semibold text-slate-700">

                Email

                <input
                  required
                  type="email"
                  maxLength={254}
                  value={form.email}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      email: event.target.value,
                    })
                  }
                  placeholder="nama@email.com"
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                />

              </label>

              {/* ROLE */}
              <label className="block text-xs font-semibold text-slate-700">

                Role akun

                <select
                  value={form.role}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      role: event.target.value as AccountRole,
                    })
                  }
                  className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal outline-none focus:border-violet-400"
                >
                  <option value="ADMIN">
                    ADMIN
                  </option>

                  <option value="SUPER_ADMIN">
                    SUPER_ADMIN
                  </option>
                </select>

              </label>

              {/* PASSWORD */}
              <label className="block text-xs font-semibold text-slate-700">

                Kata sandi

                {editing && (
                  <span className="ml-1 font-normal text-slate-400">
                    (kosongkan jika tidak diubah)
                  </span>
                )}

                <span className="relative mt-1.5 block">

                  <input
                    required={!editing}
                    minLength={12}
                    maxLength={128}
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        password: event.target.value,
                      })
                    }
                    placeholder={
                      editing
                        ? 'Minimal 12 karakter jika diubah'
                        : 'Minimal 12 karakter'
                    }
                    className="h-10 w-full rounded-lg border border-slate-200 px-3 pr-10 text-sm font-normal outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    aria-label={
                      showPassword
                        ? 'Sembunyikan kata sandi'
                        : 'Tampilkan kata sandi'
                    }
                    className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-violet-700"
                  >
                    {showPassword
                      ? <EyeOff size={16} />
                      : <Eye size={16} />}
                  </button>

                </span>
              </label>

              {/* KETERANGAN ROLE DINAMIS */}
              <div
                className={`rounded-xl border p-3 ${
                  form.role === 'SUPER_ADMIN'
                    ? 'border-pink-200 bg-pink-50'
                    : 'border-violet-200 bg-violet-50'
                }`}
              >

                <div
                  className={`flex items-center gap-2 ${
                    form.role === 'SUPER_ADMIN'
                      ? 'text-pink-800'
                      : 'text-violet-800'
                  }`}
                >

                  <ShieldCheck size={18} />

                  <strong className="text-xs">
                    Role akun: {form.role}
                  </strong>

                </div>

                <p
                  className={`mt-1 text-[11px] ${
                    form.role === 'SUPER_ADMIN'
                      ? 'text-pink-700'
                      : 'text-violet-700'
                  }`}
                >
                  {form.role === 'SUPER_ADMIN'
                    ? 'Akun ini mendapatkan akses pengelolaan akun dan rekapitulasi sistem PELITA.'
                    : 'Akun ini mendapatkan akses operasional sistem PELITA dan rekapitulasi.'}
                </p>

              </div>

              {/* PESAN ERROR */}
              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
                >
                  {errorMessage}
                </p>
              )}

              {/* TOMBOL */}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-9 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={isSaving}
                  className="min-h-9 rounded-lg bg-gradient-to-r from-violet-700 to-purple-600 px-5 text-xs font-semibold text-white shadow-md shadow-violet-200 disabled:opacity-60"
                >
                  {isSaving
                    ? 'Menyimpan...'
                    : editing
                      ? 'Simpan Perubahan'
                      : 'Simpan Akun'}
                </button>

              </div>

            </form>
          </section>
        </div>
      )}

    </div>
  );
}

// KOMPONEN KARTU STATISTIK
function AccountStat({
  title,
  value,
  caption,
  icon: Icon,
  tone,
}: {
  title: string;
  value: number;
  caption: string;
  icon: typeof Users;
  tone: 'violet' | 'pink';
}) {
  const tones = {
    violet:
      'border-violet-200 bg-gradient-to-br from-violet-50 to-white text-violet-800',
    pink:
      'border-pink-200 bg-gradient-to-br from-pink-50 to-white text-pink-800',
  };

  const iconTones = {
    violet: 'bg-violet-100 text-violet-700',
    pink: 'bg-pink-100 text-pink-700',
  };

  return (
    <article
      className={`flex min-h-[112px] items-center gap-3 rounded-xl border p-4 ${tones[tone]}`}
    >

      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${iconTones[tone]}`}
      >
        <Icon size={20} />
      </span>

      <span>
        <span className="block text-xs font-semibold">
          {title}
        </span>

        <strong className="mt-0.5 block text-2xl leading-tight">
          {value}
        </strong>

        <small className="mt-1 block text-[11px] opacity-70">
          {caption}
        </small>
      </span>

    </article>
  );
}
