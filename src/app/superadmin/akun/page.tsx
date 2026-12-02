'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { ApiUser, apiRequest } from '../../../lib/api';
import { Search, Plus, ShieldCheck, Users, UserRound, UserRoundCog, Pencil, Trash2, X, Eye, EyeOff } from 'lucide-react';

type AccountRole = 'ADMIN' | 'KADER';
type Account = Pick<ApiUser, 'id' | 'name' | 'email'> & { roles: AccountRole[]; createdAt: string };
type AccountForm = { name: string; email: string; password: string; roles: AccountRole[] };

const initialForm: AccountForm = { name: '', email: '', password: '', roles: ['KADER'] };

function shortDate(value: string) {
  return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value));
}

function roleLabel(roles: AccountRole[]) {
  if (roles.includes('ADMIN') && roles.includes('KADER')) return 'Admin & Kader';
  return roles.includes('ADMIN') ? 'Super Admin' : 'Kader';
}

export default function KelolaAkunPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | AccountRole>('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [form, setForm] = useState<AccountForm>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadAccounts = useCallback(async () => {
    try {
      const result = await apiRequest<Account[]>('/admin/accounts');
      setAccounts(result.data);
      setErrorMessage('');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal memuat akun.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest<Account[]>('/admin/accounts')
      .then((result) => {
        if (!active) return;
        setAccounts(result.data);
        setErrorMessage('');
      })
      .catch((error) => {
        if (active) setErrorMessage(error instanceof Error ? error.message : 'Gagal memuat akun.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filteredAccounts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    return accounts.filter((account) => {
      const matchesSearch = !query || `${account.name} ${account.email}`.toLocaleLowerCase('id-ID').includes(query);
      const matchesRole = roleFilter === 'ALL' || account.roles.includes(roleFilter);
      return matchesSearch && matchesRole;
    });
  }, [accounts, search, roleFilter]);

  function openCreate() {
    setEditing(null);
    setForm(initialForm);
    setShowPassword(false);
    setErrorMessage('');
    setIsModalOpen(true);
  }

  function openEdit(account: Account) {
    setEditing(account);
    setForm({ name: account.name, email: account.email, password: '', roles: account.roles });
    setShowPassword(false);
    setErrorMessage('');
    setIsModalOpen(true);
  }

  function toggleRole(role: AccountRole) {
    setForm((current) => ({
      ...current,
      roles: current.roles.includes(role)
        ? current.roles.filter((item) => item !== role)
        : [...current.roles, role],
    }));
  }

  async function saveAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage('');
    if (!form.roles.length) {
      setErrorMessage('Pilih minimal satu role untuk akun ini.');
      return;
    }
    setIsSaving(true);
    const body = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      ...(form.password ? { password: form.password } : {}),
      roles: form.roles,
    };
    try {
      if (editing) {
        await apiRequest<Account>(`/admin/accounts/${editing.id}`, { method: 'PATCH', body: JSON.stringify(body) });
        setNotice('Akun berhasil diperbarui.');
      } else {
        await apiRequest<Account>('/admin/accounts', { method: 'POST', body: JSON.stringify(body) });
        setNotice('Akun baru berhasil ditambahkan.');
      }
      setIsModalOpen(false);
      await loadAccounts();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menyimpan akun.');
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteAccount(account: Account) {
    if (!window.confirm(`Hapus akun ${account.name} (${account.email})?`)) return;
    setErrorMessage('');
    setNotice('');
    try {
      await apiRequest<null>(`/admin/accounts/${account.id}`, { method: 'DELETE' });
      setNotice('Akun berhasil dihapus.');
      await loadAccounts();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Gagal menghapus akun.');
    }
  }

  const totalAdmins = accounts.filter((account) => account.roles.includes('ADMIN')).length;
  const totalKaders = accounts.filter((account) => account.roles.includes('KADER')).length;

  return (
    <div className="-m-4 min-h-full bg-[#f4f6fb] p-4 sm:p-5 md:-m-6 md:p-6">
      <div className="mx-auto max-w-[1500px] space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-[0_3px_14px_rgba(39,52,90,0.04)]">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-100 to-fuchsia-100 text-violet-700"><UserRoundCog size={22} /></span>
            <div><h1 className="text-xl font-extrabold tracking-tight text-[#26163b] sm:text-2xl">Kelola Akun</h1><p className="mt-0.5 text-xs text-slate-500 sm:text-sm">Atur akun dan role pengguna sistem PELITA.</p></div>
          </div>
          <button type="button" onClick={openCreate} className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-700 to-purple-600 px-4 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg"><Plus size={17} />Tambah Akun</button>
        </header>

        {errorMessage && !isModalOpen && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{errorMessage}</p>}
        {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}

        <section className="grid gap-3 sm:grid-cols-3">
          <AccountStat title="Total Akun" value={accounts.length} caption="pengguna" icon={Users} tone="violet" />
          <AccountStat title="Super Admin" value={totalAdmins} caption="akun dengan akses admin" icon={ShieldCheck} tone="pink" />
          <AccountStat title="Kader" value={totalKaders} caption="akun kader" icon={UserRound} tone="blue" />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_3px_14px_rgba(39,52,90,0.035)]">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 p-4">
            <label className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 text-slate-400 focus-within:border-violet-300 focus-within:bg-white"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama atau email..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400" /></label>
            <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value as 'ALL' | AccountRole)} className="h-10 min-w-[145px] rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-700 outline-none focus:border-violet-300"><option value="ALL">Semua Peran</option><option value="ADMIN">Super Admin</option><option value="KADER">Kader</option></select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[740px] border-collapse text-left text-xs">
              <thead className="bg-violet-50 text-slate-700"><tr><th className="w-14 px-4 py-3 text-center font-semibold">No.</th><th className="px-4 py-3 font-semibold">Nama</th><th className="px-4 py-3 font-semibold">Email</th><th className="px-4 py-3 font-semibold">Peran</th><th className="px-4 py-3 font-semibold">Tanggal Dibuat</th><th className="px-4 py-3 font-semibold">Akses</th><th className="px-4 py-3 text-center font-semibold">Aksi</th></tr></thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredAccounts.map((account, index) => (
                  <tr key={account.id} className="transition hover:bg-violet-50/40">
                    <td className="px-4 py-3 text-center text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3"><span className="flex items-center gap-2.5"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-fuchsia-100 font-bold text-violet-700">{account.name.charAt(0).toUpperCase()}</span><span className="font-semibold text-slate-800">{account.name}</span></span></td>
                    <td className="px-4 py-3 text-slate-700">{account.email}</td>
                    <td className="px-4 py-3"><span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${account.roles.includes('ADMIN') ? 'bg-violet-100 text-violet-800' : 'bg-blue-100 text-blue-800'}`}>{roleLabel(account.roles)}</span></td>
                    <td className="px-4 py-3 text-slate-600">{shortDate(account.createdAt)}</td>
                    <td className="px-4 py-3"><span className={`inline-flex items-center gap-1.5 ${account.roles.length ? 'text-emerald-700' : 'text-slate-500'}`}><span className={`h-1.5 w-1.5 rounded-full ${account.roles.length ? 'bg-emerald-500' : 'bg-slate-400'}`} />{account.roles.length ? 'Akses aktif' : 'Tanpa role'}</span></td>
                    <td className="px-4 py-3"><div className="flex justify-center gap-1"><button type="button" aria-label={`Edit ${account.name}`} onClick={() => openEdit(account)} className="flex h-8 w-8 items-center justify-center rounded-lg text-violet-700 transition hover:bg-violet-100"><Pencil size={15} /></button><button type="button" aria-label={`Hapus ${account.name}`} onClick={() => void deleteAccount(account)} className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 transition hover:bg-rose-50"><Trash2 size={15} /></button></div></td>
                  </tr>
                ))}
                {!filteredAccounts.length && <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-500">{isLoading ? 'Memuat akun...' : accounts.length ? 'Tidak ada akun yang cocok dengan pencarian.' : 'Belum ada akun pengguna.'}</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-500">Menampilkan {filteredAccounts.length} dari {accounts.length} akun</div>
        </section>
      </div>

      {isModalOpen && <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsModalOpen(false); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="account-dialog-title" className="my-auto w-full max-w-xl rounded-2xl border border-white/80 bg-white p-5 shadow-2xl sm:p-6">
          <header className="mb-5 flex items-start justify-between gap-4"><div><span className="text-[10px] font-bold uppercase tracking-[0.18em] text-violet-600">Administrasi PELITA</span><h2 id="account-dialog-title" className="mt-1 text-lg font-bold text-slate-900">{editing ? 'Edit Akun' : 'Tambah Akun'}</h2><p className="mt-1 text-xs text-slate-500">Lengkapi informasi dasar dan tentukan akses pengguna.</p></div><button type="button" onClick={() => setIsModalOpen(false)} aria-label="Tutup" className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"><X size={17} /></button></header>
          <form onSubmit={saveAccount} className="space-y-4">
            <label className="block text-xs font-semibold text-slate-700">Nama lengkap<input required minLength={2} maxLength={120} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Masukkan nama lengkap" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100" /></label>
            <label className="block text-xs font-semibold text-slate-700">Email<input required type="email" maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="nama@email.com" className="mt-1.5 h-10 w-full rounded-lg border border-slate-200 px-3 text-sm font-normal outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100" /></label>
            <label className="block text-xs font-semibold text-slate-700">Kata sandi{editing && <span className="ml-1 font-normal text-slate-400">(kosongkan jika tidak diubah)</span>}<span className="relative mt-1.5 block"><input required={!editing} minLength={12} maxLength={128} type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder={editing ? 'Minimal 12 karakter jika diubah' : 'Minimal 12 karakter'} className="h-10 w-full rounded-lg border border-slate-200 px-3 pr-10 text-sm font-normal outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100" /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-violet-700">{showPassword ? <EyeOff size={16} /> : <Eye size={16} />}</button></span></label>
            <fieldset><legend className="text-xs font-semibold text-slate-700">Role akun</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(['KADER', 'ADMIN'] as AccountRole[]).map((role) => <label key={role} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${form.roles.includes(role) ? 'border-violet-300 bg-violet-50' : 'border-slate-200 hover:bg-slate-50'}`}><input type="checkbox" checked={form.roles.includes(role)} onChange={() => toggleRole(role)} className="h-4 w-4 accent-violet-700" /><span className={`flex h-9 w-9 items-center justify-center rounded-lg ${role === 'ADMIN' ? 'bg-violet-100 text-violet-700' : 'bg-blue-100 text-blue-700'}`}>{role === 'ADMIN' ? <ShieldCheck size={17} /> : <UserRound size={17} />}</span><span><strong className="block text-xs text-slate-800">{role === 'ADMIN' ? 'Super Admin' : 'Kader'}</strong><small className="text-[10px] text-slate-500">{role === 'ADMIN' ? 'Akses administrasi' : 'Akses operasional'}</small></span></label>)}
            </div></fieldset>
            {isModalOpen && errorMessage && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">{errorMessage}</p>}
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setIsModalOpen(false)} className="min-h-9 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 hover:bg-slate-50">Batal</button><button type="submit" disabled={isSaving} className="min-h-9 rounded-lg bg-gradient-to-r from-violet-700 to-purple-600 px-5 text-xs font-semibold text-white shadow-md shadow-violet-200 disabled:opacity-60">{isSaving ? 'Menyimpan...' : editing ? 'Simpan Perubahan' : 'Simpan Akun'}</button></div>
          </form>
        </section>
      </div>}
    </div>
  );
}

function AccountStat({ title, value, caption, icon: Icon, tone }: { title: string; value: number; caption: string; icon: typeof Users; tone: 'violet' | 'pink' | 'blue' }) {
  const tones = { violet: 'border-violet-200 bg-gradient-to-br from-violet-50 to-white text-violet-800', pink: 'border-pink-200 bg-gradient-to-br from-pink-50 to-white text-pink-800', blue: 'border-blue-200 bg-gradient-to-br from-blue-50 to-white text-blue-800' };
  const iconTones = { violet: 'bg-violet-100 text-violet-700', pink: 'bg-pink-100 text-pink-700', blue: 'bg-blue-100 text-blue-700' };
  return <article className={`flex min-h-[84px] items-center gap-3 rounded-xl border p-3.5 ${tones[tone]}`}><span className={`flex h-10 w-10 items-center justify-center rounded-full ${iconTones[tone]}`}><Icon size={19} /></span><span><span className="block text-[11px] font-semibold">{title}</span><strong className="block text-xl leading-tight">{value}</strong><small className="text-[10px] opacity-70">{caption}</small></span></article>;
}
