// ============================================================================
// Pemetaan modul -> tabel Google Sheets
// ============================================================================
// BERKAS INI DIHASILKAN dari config/modules/index.ts + apps-script/Code.gs.
// Kunci tabel HARUS sama dengan `TABLE_DEFS` di Code.gs.
//
// Modul yang belum ada di sini masih memakai data lokal (mock/localStorage):
// modul dengan alur persetujuan (rencana-program-kerja, rencana-giat) dan
// pencatatan surat masuk (disposisi).

/** Semua nama tabel yang dikenal backend Apps Script. */
export const TABLE_NAMES = [
  'Baduta',
  'Balita',
  'Bmd',
  'CatatanSipil',
  'EkbangRencanaGiat',
  'EkbangRencanaProgramKerja',
  'fasilitas',
  'IbuHamil',
  'kejadian',
  'Kepegawaian',
  'Kependudukan',
  'Kerumahtanggaan',
  'KesosRencanaGiat',
  'KesosRencanaProgramKerja',
  'Lansia',
  'Musrenbang',
  'PembinaanLembaga',
  'Pemberdayaan',
  'PemerintahanRencanaGiat',
  'PemerintahanRencanaProgramKerja',
  'pendudukSementara',
  'pengurus',
  'PengurusKarta',
  'PengurusLpm',
  'PengurusPkk',
  'PengurusPosyandu',
  'Pertanahan',
  'perubahanPenduduk',
  'PetugasKebersihan',
  'PetugasMagot',
  'PotensiKesos',
  'proyek',
  'SekelRencanaGiat',
  'SekelRencanaProgramKerja',
  'SuratKeluar',
  'SuratMasuk',
  'Umkm',
] as const;

export type TableName = (typeof TABLE_NAMES)[number];

/** `role/slug` -> nama tabel di TABLE_DEFS. */
export const MODULE_TABLES: Record<string, TableName> = {
  'pemerintahan/pengurus': 'pengurus',
  'pemerintahan/trantibum': 'kejadian',
  'pemerintahan/penduduk-sementara': 'pendudukSementara',
  'pemerintahan/perubahan-penduduk': 'perubahanPenduduk',
  'pemerintahan/kependudukan': 'Kependudukan',
  'pemerintahan/catatan-sipil': 'CatatanSipil',
  'pemerintahan/pertanahan': 'Pertanahan',
  'sekel/surat-keluar': 'SuratKeluar',
  'sekel/kerumahtanggaan': 'Kerumahtanggaan',
  'sekel/kepegawaian': 'Kepegawaian',
  'sekel/bmd': 'Bmd',
  'ekbang/infrastruktur': 'proyek',
  'ekbang/fasilitas-sarpras': 'fasilitas',
  'ekbang/musrenbang': 'Musrenbang',
  'ekbang/umkm': 'Umkm',
  'ekbang/pemberdayaan': 'Pemberdayaan',
  'ekbang/petugas-kebersihan': 'PetugasKebersihan',
  'ekbang/petugas-magot': 'PetugasMagot',
  'kesos/potensi-kesos': 'PotensiKesos',
  'kesos/pembinaan-lembaga': 'PembinaanLembaga',
  'kesos/pengurus-posyandu': 'PengurusPosyandu',
  'kesos/pengurus-karta': 'PengurusKarta',
  'kesos/pengurus-pkk': 'PengurusPkk',
  'kesos/pengurus-lpm': 'PengurusLpm',
  'kesos/balita': 'Balita',
  'kesos/baduta': 'Baduta',
  'kesos/ibu-hamil': 'IbuHamil',
  'kesos/lansia': 'Lansia',
};

/** Modul dengan tampilan berkelompok (kartu per RW, berisi RT). */
export const GROUPED_MODULES: Record<string, { groupBy: string; groupLabel: string }> = {
  pengurus: { groupBy: 'Wilayah', groupLabel: 'RW' },
};

export function tableFor(role: string, slug: string): TableName | undefined {
  return MODULE_TABLES[`${role}/${slug}`];
}
