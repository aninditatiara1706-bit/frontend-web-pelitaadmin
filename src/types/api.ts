
export type UserRole = 'ADMIN' | 'SUPER_ADMIN';

export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: { page: number; limit: number; total: number; totalPages: number };
};

export type ApiUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

export type Category = 'BALITA' | 'IBU_HAMIL' | 'LANSIA';

export type Participant = {
  id: string;
  nik: string;
  nama: string;
  tanggalLahir: string;
  jenisKelamin: 'LAKI_LAKI' | 'PEREMPUAN';
  kategori: Category;
  alamat: string;
  noTelepon: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Schedule = {
  id: string;
  tanggal: string;
  lokasi: string;
  deskripsi: string | null;
  status: 'MENDATANG' | 'BERJALAN' | 'SELESAI';
  _count?: { antrean: number; pemeriksaan: number };
};

export type QueueRecord = {
  id: string;
  noAntrean: number;
  pesertaId: string;
  jadwalId: string;
  status: 'MENUNGGU' | 'DIPERIKSA' | 'SELESAI' | 'BATAL';
  tanggal: string;
  peserta: Participant;
  jadwal: Schedule;
};

export type Examination = {
  id: string;
  pesertaId: string;
  jadwalId: string;
  tanggalPemeriksaan: string;
  tinggiBadan: string | number | null;
  beratBadan: string | number | null;
  lingkarKepala: string | number | null;
  catatan: string | null;
  statusPemeriksaan: 'SELESAI' | 'BELUM_DIPERIKSA';
  peserta: Participant;
  jadwal: Schedule;
};
