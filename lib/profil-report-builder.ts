import { ProfilKesosRwData, ProfilKesosAggregate } from '@/types/kesos';
import { ProfilEkbangRwData, ProfilEkonomiRw } from '@/types/ekbang';
import { PendudukRecord } from '@/types/penduduk';
import { aggregateProfilKesos } from '@/lib/kesos-calc';
import { aggregateProfilEkbang, EkbangAggregationResult } from '@/lib/ekbang-calc';
import { MOCK_PENGURUS_RW, MOCK_PENGURUS_RT } from '@/data/mock-data';

export interface PengurusSheetRow {
  ID?: string;
  Wilayah?: string;
  Unit?: string;
  Nama?: string;
  Jabatan?: string;
  MasaBakti?: string;
  Periode?: string;
  [key: string]: unknown;
}

export interface RtPengurusSummary {
  rt: string; // 'RT 01' .. 'RT 10'
  ketua: string;
  sekretaris: string;
  bendahara: string;
  seksiPembangunan: number;
  seksiKesos: number;
  seksiPemuda: number;
  seksiWanita: number;
}

export interface UmurRowSummary {
  label: string;
  ageKey: number | '<1' | '>60';
  lk: number;
  pr: number;
  jumlah: number;
}

export interface LabelCountItem {
  no: number;
  label: string;
  jumlah: number;
  satuan: string;
}

export interface CompleteProfilReport {
  meta: {
    isAll: boolean;
    rw: string;
    rwCoverTitle: string;
    rwShortLabel: string;
    kelurahan: string;
    kecamatan: string;
    kota: string;
    bulan: string;
    tahun: number;
    jabatanPenandatangan: string;
    namaPenandatangan: string;
    tanggalCetak: string;
  };
  kelembagaan: {
    legalitas: {
      skDari: string;
      nomorSk: string;
      tanggalSk: string;
    };
    pengurusRw: {
      ketua: string;
      sekretaris: string;
      bendahara: string;
      seksiAgama: number;
      seksiEkbang: number;
      seksiKebersihan: number;
      seksiTrantibum: number;
      seksiKesos: number;
      seksiInformasi: number;
    };
    pengurusRt: RtPengurusSummary[];
    ormas: {
      karangTarunaUnit: number;
      karangTarunaAnggota: number;
      posyanduUnit: number;
      posyanduKaderAktif: number;
      kelompokPengajian: number;
      kelompokArisan: number;
      relawanKebencanaan: number;
      pokjaPkkRw: number;
      dasawismaAktif: number;
    };
    ekonomi: {
      no: number;
      key: keyof ProfilEkonomiRw;
      label: string;
      unit: number;
      tenagaKerja: number | null;
      tenagaLabel: string;
    }[];
    totalUnitEkonomi: number;
    totalTenagaKerjaEkonomi: number;
    pendidikan: {
      no: number;
      label: string;
      unit: number;
      peserta: number;
      pesertaLabel: string;
    }[];
    keamanan: {
      posKeamanan: number;
      linmas: number;
      satpam: number;
      cctv: number;
      cerminTikung: number;
      titikRawanKejahatan: number;
      apar: number;
      kojing: number;
      titikSumberAir: number;
    };
  };
  sda: {
    luasWilayah: number;
    luasPermukiman: number;
    luasKuburan: number;
    luasPertanian: number;
    luasTaman: number;
    luasPerkantoran: number;
    luasPrasaranaLain: number;
    titikParkir: number;
    jumlahSungai: number;
    orbitasPerRt: {
      rt: string;
      sungai: string | number;
      rawanBanjir: string;
      bebasBanjir: string;
      sumurResapan: number;
      taman: number;
    }[];
    airMinum: {
      label: string;
      unit: number;
      penggunaKk: number;
      kondisiBaik: number;
      kondisiKurangBaik: number;
    }[];
    udara: string;
  };
  sdm: {
    sumberDataPenduduk: 'sheets' | 'kosong';
    totalPendudukTerdata: number;
    totalLk: number;
    totalPr: number;
    umurList: UmurRowSummary[];
    pendidikanList: LabelCountItem[];
    totalPendidikan: number;
    cacatFisik: LabelCountItem[];
    totalCacatFisik: number;
    cacatMental: LabelCountItem[];
    totalCacatMental: number;
    tenagaKerja: {
      usia15_60: number;
      ibuRumahTangga: number;
      masihSekolah: number;
    };
    mataPencaharian: LabelCountItem[];
    totalMataPencaharian: number;
    agama: LabelCountItem[];
    totalAgama: number;
    kesehatanPrioritas: {
      balitaDitimbang: number;
      balitaGiziBaik: number;
      balitaGiziKurang: number;
      balitaStunting: number;
      badutaTotal: number;
      ibuHamilTotal: number;
      ibuHamilResti: number;
      lansiaTotal: number;
      lansiaRistiPosbindu: number;
      keluargaPkh: number;
      keluargaBpnt: number;
      keluargaPbiJkn: number;
    };
  };
  sarpras: {
    transportasiJalan: { label: string; meter: number; kondisi: string }[];
    transportasiJembatan: { label: string; unit: number; kondisi: string }[];
    transportasiDarat: { label: string; status: string }[];
    transportasiUdara: { label: string; status: string }[];
    komunikasi: { label: string; nilai: number; satuan: string }[];
    airBersih: {
      sumurPompaUnit: number;
      sumurGaliUnit: number;
      hidranUmumUnit: number;
      mckUnit: number;
      pamUnit: number;
      sumurGaliKk: number;
      hidranUmumKk: number;
      sumurPompaKk: number;
      perpipaanKk: number;
      pamKk: number;
      mckKk: number;
      kondisiSumurPompaBaik: number;
      kondisiHidranUmumBaik: number;
      kondisiMckBaik: number;
    };
    drainase: { unit: number; kondisi: string };
    pemerintahan: { kantorRwUnit: number; kepemilikan: string };
    peribadatan: { label: string; jumlah: number }[];
    olahraga: { label: string; jumlah: number }[];
    kesehatan: { label: string; jumlah: number }[];
    pendidikanSarpras: { label: string; jumlah: number }[];
    penerangan: { lampuGang: string; kondisi: string };
    pariwisata: { no: number; label: string; jumlah: number }[];
    tpsUmum: string;
  };
}

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function normalizeRwCode(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  const m = s.match(/(\d+)/);
  if (!m) return s.toUpperCase();
  return `RW ${String(Number(m[1])).padStart(2, '0')}`;
}

export function normalizeRtCode(raw: unknown): string {
  const s = String(raw ?? '').trim();
  if (!s) return '';
  const m = s.match(/(\d+)/);
  if (!m) return s.toUpperCase();
  return `RT ${String(Number(m[1])).padStart(2, '0')}`;
}

function parseAgeFromBirthDate(raw: unknown, refYear: number): number | null {
  if (!raw) return null;
  const s = String(raw).trim();
  if (!s) return null;

  let d = 0;
  let m = 0;
  let y = 0;

  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{4}$/.test(s)) {
    const parts = s.split(/[/-]/);
    d = Number(parts[0]);
    m = Number(parts[1]);
    y = Number(parts[2]);
  } else if (/^\d{4}-\d{1,2}-\d{1,2}/.test(s)) {
    const parts = s.slice(0, 10).split('-');
    y = Number(parts[0]);
    m = Number(parts[1]);
    d = Number(parts[2]);
  } else if (/^\d{1,3}$/.test(s)) {
    const directAge = Number(s);
    return directAge >= 0 && directAge <= 120 ? directAge : null;
  } else {
    return null;
  }

  if (!y || y < 1900 || y > refYear) return null;
  const now = new Date();
  let age = now.getFullYear() - y;
  if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
    const beforeBirthday =
      now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d);
    if (beforeBirthday) age--;
  }
  return age < 0 ? 0 : age;
}

function normalizeGender(raw: unknown): 'LK' | 'PR' | null {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return null;
  if (s === 'l' || s === 'lk' || s.includes('laki')) return 'LK';
  if (s === 'p' || s === 'pr' || s.includes('perempuan') || s.includes('wanita')) return 'PR';
  return null;
}

const PENDIDIKAN_TEMPLATE_LABELS = [
  'Tidak/Belum Sekolah',
  'Usia 7 - 45 tahun tidak pernah sekolah',
  'Tidak Tamat SD/sederajat',
  'Sedang TK/Sederajat',
  'Sedang SD/sederajat',
  'Tamat SD/sederajat',
  'Sedang SLTP/sederajat',
  'Tamat SLTP/sederajat',
  'Sedang SLTA/sederajat',
  'Tamat SLTA/sederajat',
  'Sedang D-1/sederajat',
  'Tamat D-1/sederajat',
  'Sedang D-2/sederajat',
  'Tamat D-2/sederajat',
  'Sedang D-3/sederajat',
  'Tamat D-3/sederajat',
  'Sedang D-4/sederajat',
  'Tamat D-4/sederajat',
  'Sedang S-1/sederajat',
  'Tamat S-1/sederajat',
  'Sedang S-2/sederajat',
  'Tamat S-2/sederajat',
  'Sedang S-3/sederajat',
  'Tamat S-3/sederajat',
] as const;

function matchPendidikanIndex(raw: unknown): number {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return -1;

  for (let i = 0; i < PENDIDIKAN_TEMPLATE_LABELS.length; i++) {
    if (s === PENDIDIKAN_TEMPLATE_LABELS[i].toLowerCase()) return i;
  }

  if (s.includes('belum sekolah') || s === 'tidak/belum sekolah' || s === 'tidak sekolah') return 0;
  if (s.includes('tidak pernah sekolah')) return 1;
  if (s.includes('tidak tamat sd') || s.includes('belum tamat sd')) return 2;
  if (s.includes('sedang tk') || s === 'tk' || s === 'paud') return 3;
  if (s.includes('sedang sd')) return 4;
  if (s.includes('tamat sd') || s === 'sd' || s === 'sd/sederajat') return 5;
  if (s.includes('sedang sltp') || s.includes('sedang smp')) return 6;
  if (s.includes('tamat sltp') || s.includes('tamat smp') || s === 'sltp' || s === 'smp' || s === 'sltp/sederajat') return 7;
  if (s.includes('sedang slta') || s.includes('sedang sma') || s.includes('sedang smk')) return 8;
  if (s.includes('tamat slta') || s.includes('tamat sma') || s.includes('tamat smk') || s === 'slta' || s === 'sma' || s === 'smk' || s === 'slta/sederajat') return 9;
  if (s.includes('sedang d-1') || s.includes('sedang d1')) return 10;
  if (s.includes('d-1') || s.includes('d1') || s === 'diploma i') return 11;
  if (s.includes('sedang d-2') || s.includes('sedang d2')) return 12;
  if (s.includes('d-2') || s.includes('d2') || s === 'diploma ii') return 13;
  if (s.includes('sedang d-3') || s.includes('sedang d3')) return 14;
  if (s.includes('d-3') || s.includes('d3') || s.includes('akademi') || s.includes('diploma iii')) return 15;
  if (s.includes('sedang d-4') || s.includes('sedang d4')) return 16;
  if (s.includes('d-4') || s.includes('d4')) return 17;
  if (s.includes('sedang s-1') || s.includes('sedang s1')) return 18;
  if (s.includes('s-1') || s.includes('s1') || s.includes('strata i') || s.includes('diploma iv')) return 19;
  if (s.includes('sedang s-2') || s.includes('sedang s2')) return 20;
  if (s.includes('s-2') || s.includes('s2') || s.includes('strata ii') || s.includes('magister')) return 21;
  if (s.includes('sedang s-3') || s.includes('sedang s3')) return 22;
  if (s.includes('s-3') || s.includes('s3') || s.includes('strata iii') || s.includes('doktor')) return 23;

  return -1;
}

const PEKERJAAN_TEMPLATE_LABELS = [
  'Pegawai Negeri Sipil',
  'TNI',
  'POLRI',
  'Buruh Harian Lepas',
  'Guru Swasta',
  'Karyawan BUMN',
  'Karyawan BUMD',
  'Karyawan Swasta',
  'Dosen',
  'Dokter',
  'Perawat',
  'Apoteker',
  'Bidan',
  'Wartawan',
  'Purnawirawan/Pensiunan',
  'Wiraswasta',
  'Ibu Rumah Tangga',
  'Pengrajin',
  'Pedagang',
  'Penjahit',
  'Montir',
  'Sopir',
  'Pengemudi Becak',
  'Pelajar/Mahasiswa',
  'Belum/Tidak Bekerja',
] as const;

function matchPekerjaanIndex(raw: unknown): number {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return -1;

  for (let i = 0; i < PEKERJAAN_TEMPLATE_LABELS.length; i++) {
    if (s === PEKERJAAN_TEMPLATE_LABELS[i].toLowerCase()) return i;
  }

  if (s.includes('pns') || s.includes('pegawai negeri')) return 0;
  if (s === 'tni' || s.includes('tentara')) return 1;
  if (s.includes('polri') || s.includes('kepolisian')) return 2;
  if (s.includes('buruh')) return 3;
  if (s.includes('guru')) return 4;
  if (s.includes('bumn')) return 5;
  if (s.includes('bumd')) return 6;
  if (s.includes('karyawan swasta') || s.includes('pegawai swasta') || s === 'swasta') return 7;
  if (s.includes('dosen')) return 8;
  if (s.includes('dokter')) return 9;
  if (s.includes('perawat')) return 10;
  if (s.includes('apoteker')) return 11;
  if (s.includes('bidan')) return 12;
  if (s.includes('wartawan') || s.includes('jurnalis')) return 13;
  if (s.includes('pensiun') || s.includes('purnawirawan')) return 14;
  if (s.includes('wiraswasta') || s.includes('wirausaha')) return 15;
  if (s.includes('rumah tangga') || s === 'irt') return 16;
  if (s.includes('pengrajin')) return 17;
  if (s.includes('pedagang') || s.includes('perdagangan')) return 18;
  if (s.includes('penjahit')) return 19;
  if (s.includes('montir') || s.includes('mekanik')) return 20;
  if (s.includes('sopir') || s.includes('supir') || s.includes('pengemudi') && !s.includes('becak')) return 21;
  if (s.includes('becak')) return 22;
  if (s.includes('pelajar') || s.includes('mahasiswa')) return 23;
  if (s.includes('belum') || s.includes('tidak bekerja')) return 24;

  return -1;
}

function matchAgamaIndex(raw: unknown): number {
  const s = String(raw ?? '').trim().toLowerCase();
  if (!s) return -1;
  if (s.includes('islam')) return 0;
  if (s.includes('kristen') || s.includes('protestan')) return 1;
  if (s.includes('katolik') || s.includes('khatolik')) return 2;
  if (s.includes('hindu')) return 3;
  if (s.includes('budha') || s.includes('buddha') || s.includes('konghucu')) return 4;
  return -1;
}

export interface BuildProfilOptions {
  rw: string; // 'ALL' or 'RW 01' .. 'RW 16'
  kesosData: ProfilKesosRwData[];
  ekbangData: ProfilEkbangRwData[];
  pendudukList?: PendudukRecord[];
  pengurusList?: PengurusSheetRow[];
  namaKetuaRw?: string;
  bulan?: string;
  tahun?: number;
}

export function buildCompleteProfilReport(options: BuildProfilOptions): CompleteProfilReport {
  const now = new Date();
  const defaultBulan = BULAN_ID[now.getMonth()] || 'November';
  const defaultTahun = now.getFullYear() || 2026;

  const {
    rw = 'ALL',
    kesosData,
    ekbangData,
    pendudukList = [],
    pengurusList = [],
    namaKetuaRw,
    bulan = defaultBulan,
    tahun = defaultTahun,
  } = options;

  const isAll = !rw || rw === 'ALL';
  const normalizedTargetRw = isAll ? 'ALL' : normalizeRwCode(rw);

  const activeKesosList = isAll
    ? kesosData
    : kesosData.filter((k) => normalizeRwCode(k.rw) === normalizedTargetRw);
  const activeEkbangList = isAll
    ? ekbangData
    : ekbangData.filter((e) => normalizeRwCode(e.rw) === normalizedTargetRw);

  const aggKesos: ProfilKesosAggregate = aggregateProfilKesos(activeKesosList);
  const aggEkbang: EkbangAggregationResult = aggregateProfilEkbang(activeEkbangList);

  const targetKesosRw = isAll ? null : activeKesosList[0] || null;
  const targetEkbangRw = isAll ? null : activeEkbangList[0] || null;

  // --- Pengurus RW & RT (dari Google Sheets atau fallback data sistem) ---
  const sourcePengurus: PengurusSheetRow[] =
    pengurusList.length > 0
      ? pengurusList
      : [
          ...MOCK_PENGURUS_RW.map((p) => ({
            Wilayah: p.rw,
            Nama: p.nama,
            Jabatan: p.jabatan,
            MasaBakti: p.periode,
          })),
          ...MOCK_PENGURUS_RT.map((p) => ({
            Wilayah: p.rw,
            Nama: p.nama,
            Jabatan: p.jabatan,
            MasaBakti: p.periode,
          })),
        ];

  const scopedPengurus = isAll
    ? sourcePengurus
    : sourcePengurus.filter(
        (p) => normalizeRwCode(p.Wilayah || p.Unit || '') === normalizedTargetRw
      );

  const isRwRole = (jab: string) => {
    const j = jab.toLowerCase();
    return (j.includes('rw') || j.includes('warga')) && !j.includes('rt') && !j.includes('tetangga');
  };

  const extractRtFromJabatan = (jab: string): string => {
    const m = jab.match(/tetangga\s*(\d+)/i) ?? jab.match(/\brt\.?\s*(\d+)/i);
    if (!m) return '';
    return `RT ${String(Number(m[1])).padStart(2, '0')}`;
  };

  const rwOfficers = scopedPengurus.filter((p) => isRwRole(String(p.Jabatan ?? '')));
  const findRwOfficerName = (keyword: string) =>
    rwOfficers
      .filter((p) => String(p.Jabatan ?? '').toLowerCase().includes(keyword))
      .map((p) => String(p.Nama ?? '').trim())
      .filter(Boolean);

  const ketuaRwNames = findRwOfficerName('ketua');
  const sekretarisRwNames = findRwOfficerName('sekretaris');
  const bendaharaRwNames = findRwOfficerName('bendahara');

  const resolvedSingleKetuaRw =
    namaKetuaRw ||
    ketuaRwNames[0] ||
    targetKesosRw?.namaKetuaRw ||
    targetEkbangRw?.namaKetuaRw ||
    `Ketua ${normalizedTargetRw}`;

  const countRwSeksi = (kw: string) =>
    rwOfficers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes(kw)).length;

  const pengurusRt: RtPengurusSummary[] = Array.from({ length: 10 }, (_, idx) => {
    const rtCode = `RT ${String(idx + 1).padStart(2, '0')}`;
    const rtMembers = scopedPengurus.filter(
      (p) => extractRtFromJabatan(String(p.Jabatan ?? '')) === rtCode
    );

    const byRole = (kw: string) =>
      rtMembers
        .filter((p) => String(p.Jabatan ?? '').toLowerCase().includes(kw))
        .map((p) => String(p.Nama ?? '').trim())
        .filter(Boolean);

    const ketuaList = byRole('ketua');
    const sekList = byRole('sekretaris');
    const benList = byRole('bendahara');

    if (isAll) {
      return {
        rt: rtCode,
        ketua: ketuaList.length > 0 ? `${ketuaList.length} Ketua RT Terdata` : '-',
        sekretaris: sekList.length > 0 ? `${sekList.length} Sekretaris RT Terdata` : '-',
        bendahara: benList.length > 0 ? `${benList.length} Bendahara RT Terdata` : '-',
        seksiPembangunan: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('pembangunan')).length,
        seksiKesos: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('kesejahteraan')).length,
        seksiPemuda: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('pemuda')).length,
        seksiWanita: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('wanita')).length,
      };
    }

    return {
      rt: rtCode,
      ketua: ketuaList[0] || '-',
      sekretaris: sekList[0] || '-',
      bendahara: benList[0] || '-',
      seksiPembangunan: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('pembangunan')).length,
      seksiKesos: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('kesejahteraan')).length,
      seksiPemuda: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('pemuda')).length,
      seksiWanita: rtMembers.filter((p) => String(p.Jabatan ?? '').toLowerCase().includes('wanita')).length,
    };
  });

  const linmasCountFromPengurus = scopedPengurus.filter((p) =>
    String(p.Jabatan ?? '').toLowerCase().includes('linmas')
  ).length;

  // --- Bagian I.F Ekonomi (16 jenis usaha) ---
  const EKONOMI_DEFS: {
    no: number;
    key: keyof ProfilEkonomiRw;
    label: string;
    hasTenaga: boolean;
    tenagaLabel: string;
  }[] = [
    { no: 1, key: 'koperasi', label: 'Jumlah Koperasi', hasTenaga: true, tenagaLabel: 'Anggota' },
    { no: 2, key: 'industriMakanan', label: 'Industri Makanan', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 3, key: 'industriMeubel', label: 'Industri Meubeul', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 4, key: 'usahaPerdagangan', label: 'Usaha Perdagangan', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 5, key: 'warungMakan', label: 'Warung Makan', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 6, key: 'kiosKelontong', label: 'Kios/Kelontong', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 7, key: 'bengkel', label: 'Bengkel', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 8, key: 'swalayanMinimarket', label: 'Swalayan/Minimarket', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 9, key: 'percetakan', label: 'Percetakan', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 10, key: 'sablon', label: 'Sablon', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 11, key: 'konveksi', label: 'Konveksi', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 12, key: 'cafe', label: 'Cafe', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 13, key: 'salon', label: 'Salon', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 14, key: 'barbershop', label: 'Barbershop', hasTenaga: true, tenagaLabel: 'Tenaga Kerja' },
    { no: 15, key: 'pasarTradisional', label: 'Pasar Tradisional', hasTenaga: false, tenagaLabel: '-' },
    { no: 16, key: 'pasarKaget', label: 'Pasar Kaget', hasTenaga: false, tenagaLabel: '-' },
  ];

  const ekonomiRows = EKONOMI_DEFS.map((d) => {
    const aggItem = (
      aggEkbang.ekonomi as unknown as Record<
        string,
        { unit?: number; tenagaKerja?: number; anggota?: number } | undefined
      >
    )[d.key];
    const unit = Number(aggItem?.unit || 0);
    const tk = d.hasTenaga ? Number(aggItem?.tenagaKerja ?? aggItem?.anggota ?? 0) : null;
    return {
      no: d.no,
      key: d.key,
      label: d.label,
      unit,
      tenagaKerja: tk,
      tenagaLabel: d.tenagaLabel,
    };
  });

  // --- Bagian I.G Lembaga Pendidikan (13 item) ---
  const k = aggKesos.kelembagaan;
  const pendidikanKelembagaan = [
    { no: 1, label: 'Jumlah PAUD/RA', unit: k.paudRa.unit || 0, peserta: k.paudRa.peserta || 0, pesertaLabel: 'Siswa/Guru' },
    { no: 2, label: 'TKQ', unit: k.tkq.unit || 0, peserta: k.tkq.peserta || 0, pesertaLabel: 'Siswa/Guru' },
    { no: 3, label: 'Jumlah SD/Sederajat', unit: k.sdSederajat.unit || 0, peserta: k.sdSederajat.peserta || 0, pesertaLabel: 'Siswa/Guru' },
    { no: 4, label: 'Jumlah SLTP/Sederajat', unit: k.sltpSederajat.unit || 0, peserta: k.sltpSederajat.peserta || 0, pesertaLabel: 'Siswa/Guru' },
    { no: 5, label: 'Jumlah SLTA/Sederajat', unit: k.sltaSederajat.unit || 0, peserta: k.sltaSederajat.peserta || 0, pesertaLabel: 'Siswa/Guru' },
    { no: 6, label: 'Perguruan Tinggi', unit: k.perguruanTinggi.unit || 0, peserta: k.perguruanTinggi.peserta || 0, pesertaLabel: 'Mahasiswa/Dosen' },
    { no: 7, label: 'Lembaga Pendidikan Keagamaan', unit: k.pendidikanKeagamaan.unit || 0, peserta: k.pendidikanKeagamaan.peserta || 0, pesertaLabel: 'Santri/Pengajar' },
    { no: 8, label: 'Kursus Bahasa', unit: k.kursusBahasa.unit || 0, peserta: k.kursusBahasa.peserta || 0, pesertaLabel: 'Peserta/Pengajar' },
    { no: 9, label: 'Kursus Montir', unit: k.kursusMontir.unit || 0, peserta: k.kursusMontir.peserta || 0, pesertaLabel: 'Peserta/Pengajar' },
    { no: 10, label: 'Kursus Komputer', unit: k.kursusKomputer.unit || 0, peserta: k.kursusKomputer.peserta || 0, pesertaLabel: 'Peserta/Pengajar' },
    { no: 11, label: 'Kursus Kecantikan', unit: k.kursusKecantikan.unit || 0, peserta: k.kursusKecantikan.peserta || 0, pesertaLabel: 'Peserta/Pengajar' },
    { no: 12, label: 'Kursus Rias Pengantin', unit: k.kursusRiasPengantin.unit || 0, peserta: k.kursusRiasPengantin.peserta || 0, pesertaLabel: 'Peserta/Pengajar' },
    { no: 13, label: 'Kursus Las', unit: k.kursusLas.unit || 0, peserta: k.kursusLas.peserta || 0, pesertaLabel: 'Peserta/Pengajar' },
  ];

  // --- Bagian II Orbitas, Banjir, Sumur Resapan, Taman per RT 01..10 ---
  const orbitasPerRt = Array.from({ length: 10 }, (_, idx) => {
    const rtKey = `RT ${String(idx + 1).padStart(2, '0')}`;
    if (!isAll && targetEkbangRw) {
      const sda = targetEkbangRw.sda;
      return {
        rt: rtKey,
        sungai: sda.sungaiPerRt?.[rtKey] || 0,
        rawanBanjir: sda.rawanBanjirPerRt?.[rtKey] || 'Tidak',
        bebasBanjir: sda.bebasBanjirPerRt?.[rtKey] || 'Ya',
        sumurResapan: Number(sda.sumurResapanPerRt?.[rtKey] || 0),
        taman: Number(sda.tamanPerRt?.[rtKey] || 0),
      };
    }

    // Agregat Kelurahan (16 RW)
    let sungaiRwCount = 0;
    let rawanCount = 0;
    let bebasCount = 0;
    let sumurResapanSum = 0;
    let tamanSum = 0;

    activeEkbangList.forEach((rwItem) => {
      const s = rwItem.sda;
      const sg = String(s.sungaiPerRt?.[rtKey] ?? '').trim();
      if (sg && sg !== '-' && sg !== '0' && sg.toLowerCase() !== 'nihil') sungaiRwCount++;
      if (s.rawanBanjirPerRt?.[rtKey] === 'Ya') rawanCount++;
      if (s.bebasBanjirPerRt?.[rtKey] === 'Ya') bebasCount++;
      sumurResapanSum += Number(s.sumurResapanPerRt?.[rtKey] || 0);
      tamanSum += Number(s.tamanPerRt?.[rtKey] || 0);
    });

    return {
      rt: rtKey,
      sungai: sungaiRwCount,
      rawanBanjir: rawanCount > 0 ? `${rawanCount} RW Rawan` : 'Tidak',
      bebasBanjir: bebasCount > 0 ? `${bebasCount} RW Aman` : 'Ya',
      sumurResapan: sumurResapanSum,
      taman: tamanSum,
    };
  });

  const udaraStatus = isAll
    ? activeEkbangList.some((e) => e.sda.kualitasUdara === 'Kurang Sehat')
      ? 'Sehat (Sebagian Padat Lalu Lintas)'
      : 'Sehat'
    : targetEkbangRw?.sda.kualitasUdara || 'Sehat';

  // --- Bagian III SDM dari Data Penduduk Google Sheets ---
  const scopedPenduduk = isAll
    ? pendudukList
    : pendudukList.filter((p) => normalizeRwCode(p.RW) === normalizedTargetRw);

  const ageBuckets = new Map<number | '<1' | '>60', { lk: number; pr: number }>();
  ageBuckets.set('<1', { lk: 0, pr: 0 });
  for (let a = 1; a <= 60; a++) ageBuckets.set(a, { lk: 0, pr: 0 });
  ageBuckets.set('>60', { lk: 0, pr: 0 });

  const pendidikanCounts = new Array<number>(PENDIDIKAN_TEMPLATE_LABELS.length).fill(0);
  const pekerjaanCounts = new Array<number>(PEKERJAAN_TEMPLATE_LABELS.length).fill(0);
  const agamaCounts = [0, 0, 0, 0, 0];

  let usia15_60 = 0;
  let totalLk = 0;
  let totalPr = 0;

  scopedPenduduk.forEach((p) => {
    const g = normalizeGender(p.JenisKelamin);
    if (g === 'LK') totalLk++;
    else if (g === 'PR') totalPr++;

    const age = parseAgeFromBirthDate(p.TanggalLahir, tahun);
    if (age !== null && g) {
      const key: number | '<1' | '>60' = age < 1 ? '<1' : age > 60 ? '>60' : age;
      const bucket = ageBuckets.get(key);
      if (bucket) {
        if (g === 'LK') bucket.lk++;
        else bucket.pr++;
      }
      if (age >= 15 && age <= 60) usia15_60++;
    } else if (age !== null && age >= 15 && age <= 60) {
      usia15_60++;
    }

    const pIdx = matchPendidikanIndex(p.Pendidikan);
    if (pIdx !== -1) {
      pendidikanCounts[pIdx]++;
    } else if (age !== null && age >= 7 && age <= 45 && String(p.Pendidikan ?? '').toLowerCase().includes('belum')) {
      pendidikanCounts[1]++;
    }

    const jobIdx = matchPekerjaanIndex(p.Pekerjaan);
    if (jobIdx !== -1) pekerjaanCounts[jobIdx]++;

    const agIdx = matchAgamaIndex(p.Agama);
    if (agIdx !== -1) agamaCounts[agIdx]++;
  });

  const umurKeys: (number | '<1' | '>60')[] = [
    '<1',
    ...Array.from({ length: 60 }, (_, i) => i + 1),
    '>60',
  ];

  const umurList: UmurRowSummary[] = umurKeys.map((key) => {
    const b = ageBuckets.get(key) || { lk: 0, pr: 0 };
    const label =
      key === '<1' ? '< 1 Tahun' : key === '>60' ? '> 60 Tahun' : `${key} Tahun`;
    return {
      label,
      ageKey: key,
      lk: b.lk,
      pr: b.pr,
      jumlah: b.lk + b.pr,
    };
  });

  const pendidikanList: LabelCountItem[] = PENDIDIKAN_TEMPLATE_LABELS.map((label, i) => ({
    no: i + 1,
    label,
    jumlah: pendidikanCounts[i],
    satuan: 'orang',
  }));
  const totalPendidikan = pendidikanCounts.reduce((a, b) => a + b, 0);

  const sedangSekolahIndices = [3, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
  const sedangSekolahFromPendidikan = sedangSekolahIndices.reduce(
    (sum, idx) => sum + pendidikanCounts[idx],
    0
  );
  const masihSekolah = Math.max(sedangSekolahFromPendidikan, pekerjaanCounts[23]);

  const mataPencaharian: LabelCountItem[] = PEKERJAAN_TEMPLATE_LABELS.map((label, i) => ({
    no: i + 1,
    label,
    jumlah: pekerjaanCounts[i],
    satuan: 'orang',
  }));
  const totalMataPencaharian = pekerjaanCounts.reduce((a, b) => a + b, 0);

  const AGAMA_LABELS = ['Islam', 'Kristen', 'Khatolik', 'Hindu', 'Budha'];
  const agama: LabelCountItem[] = AGAMA_LABELS.map((label, i) => ({
    no: i + 1,
    label,
    jumlah: agamaCounts[i],
    satuan: 'orang',
  }));
  const totalAgama = agamaCounts.reduce((a, b) => a + b, 0);

  const kes = aggKesos.kesehatan;
  const cacatFisik: LabelCountItem[] = [
    { no: 1, label: 'Tuna Rungu', jumlah: kes.tunaRungu || 0, satuan: 'orang' },
    { no: 2, label: 'Tuna Wicara', jumlah: kes.tunaWicara || 0, satuan: 'orang' },
    { no: 3, label: 'Tuna Netra', jumlah: kes.tunaNetra || 0, satuan: 'orang' },
    { no: 4, label: 'Tuna Daksa', jumlah: kes.tunaDaksa || 0, satuan: 'orang' },
    { no: 5, label: 'Lumpuh', jumlah: kes.lumpuh || 0, satuan: 'orang' },
    { no: 6, label: 'Sumbing', jumlah: kes.sumbing || 0, satuan: 'orang' },
  ];
  const totalCacatFisik = cacatFisik.reduce((a, b) => a + b.jumlah, 0);

  const cacatMental: LabelCountItem[] = [
    { no: 1, label: 'Disabilitas Intelektual / Cacat Mental', jumlah: kes.cacatMental || 0, satuan: 'orang' },
    { no: 2, label: 'Gangguan Daya Ingat Berat', jumlah: 0, satuan: 'orang' },
    { no: 3, label: 'Gangguan Psikososial / Stres Berat', jumlah: 0, satuan: 'orang' },
  ];
  const totalCacatMental = cacatMental.reduce((a, b) => a + b.jumlah, 0);

  // --- Bagian IV Sarpras ---
  const sp = aggEkbang.sarpras;
  const sb = aggKesos.sosialBudaya;

  const anyAda = (getter: (item: ProfilEkbangRwData) => 'Ada' | 'Tidak Ada') => {
    if (!isAll && targetEkbangRw) return getter(targetEkbangRw);
    return activeEkbangList.some((item) => getter(item) === 'Ada') ? 'Ada' : 'Tidak Ada';
  };

  const dominantKondisi = <T extends string>(
    getter: (item: ProfilEkbangRwData) => T,
    fallback: T
  ): string => {
    if (!isAll && targetEkbangRw) return getter(targetEkbangRw);
    if (activeEkbangList.length === 0) return fallback;
    const counts = new Map<string, number>();
    activeEkbangList.forEach((item) => {
      const v = getter(item);
      counts.set(v, (counts.get(v) || 0) + 1);
    });
    let best = String(fallback);
    let max = -1;
    counts.forEach((cnt, key) => {
      if (cnt > max) {
        max = cnt;
        best = key;
      }
    });
    return best;
  };

  const tpsUmumText = isAll
    ? sp.tpsUmumCount > 0
      ? `Ada (${sp.tpsUmumCount} Wilayah RW)`
      : 'Tidak Ada'
    : targetEkbangRw?.sarpras.tpsUmum || 'Tidak Ada';

  return {
    meta: {
      isAll,
      rw: isAll ? 'ALL' : normalizedTargetRw,
      rwCoverTitle: isAll ? 'SELURUH RUKUN WARGA (16 RW)' : `RUKUN WARGA ${normalizedTargetRw.replace('RW ', '')}`,
      rwShortLabel: isAll ? 'SELURUH RW (16 RW)' : normalizedTargetRw.replace('RW ', ''),
      kelurahan: 'LEBAKGEDE',
      kecamatan: 'COBLONG',
      kota: 'BANDUNG',
      bulan: bulan.toUpperCase(),
      tahun,
      jabatanPenandatangan: isAll ? 'Lurah Lebakgede' : `Ketua ${normalizedTargetRw}`,
      namaPenandatangan: isAll ? 'Lurah Lebakgede' : resolvedSingleKetuaRw,
      tanggalCetak: now.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
    },
    kelembagaan: {
      legalitas: {
        skDari: 'Lurah Lebakgede',
        nomorSk: isAll
          ? 'Kolektif SK Pengurus RW 01 s/d RW 16'
          : '148 / Kep.RW-Kel.LG / 2024',
        tanggalSk: isAll
          ? 'Masa Bakti Aktif 2024 - 2029'
          : String(rwOfficers[0]?.MasaBakti || rwOfficers[0]?.Periode || 'Masa Bakti 2024 - 2029'),
      },
      pengurusRw: {
        ketua: isAll
          ? `${Math.max(ketuaRwNames.length, activeKesosList.length)} Ketua RW Aktif`
          : resolvedSingleKetuaRw,
        sekretaris: isAll
          ? sekretarisRwNames.length > 0
            ? `${sekretarisRwNames.length} Sekretaris RW Terdata`
            : '16 Sekretaris RW'
          : sekretarisRwNames[0] || '-',
        bendahara: isAll
          ? bendaharaRwNames.length > 0
            ? `${bendaharaRwNames.length} Bendahara RW Terdata`
            : '16 Bendahara RW'
          : bendaharaRwNames[0] || '-',
        seksiAgama: countRwSeksi('agama') || (isAll ? 16 : 1),
        seksiEkbang: countRwSeksi('ekonomi') + countRwSeksi('pembangunan') || (isAll ? 16 : 1),
        seksiKebersihan: countRwSeksi('kebersihan') || (isAll ? 16 : 1),
        seksiTrantibum: countRwSeksi('ketentraman') + countRwSeksi('trantib') || (isAll ? 16 : 1),
        seksiKesos: countRwSeksi('kesejahteraan') + countRwSeksi('kesos') || (isAll ? 16 : 1),
        seksiInformasi: countRwSeksi('informasi') || (isAll ? 16 : 1),
      },
      pengurusRt,
      ormas: {
        karangTarunaUnit: k.karangTarunaUnit || 0,
        karangTarunaAnggota: k.karangTarunaAnggota || 0,
        posyanduUnit: k.posyanduUnit || 0,
        posyanduKaderAktif: k.posyanduKaderAktif || 0,
        kelompokPengajian: k.kelompokPengajian || 0,
        kelompokArisan: k.kelompokArisan || 0,
        relawanKebencanaan: k.relawanSosialBencana || 0,
        pokjaPkkRw: k.pokjaPkkRw || 0,
        dasawismaAktif: k.dasawismaAktif || 0,
      },
      ekonomi: ekonomiRows,
      totalUnitEkonomi: aggEkbang.ekonomi.totalUnitUsaha,
      totalTenagaKerjaEkonomi: aggEkbang.ekonomi.totalTenagaKerja,
      pendidikan: pendidikanKelembagaan,
      keamanan: {
        posKeamanan: isAll ? activeEkbangList.length : 1,
        linmas: linmasCountFromPengurus > 0 ? linmasCountFromPengurus : isAll ? activeEkbangList.length * 2 : 2,
        satpam: 0,
        cctv: 0,
        cerminTikung: 0,
        titikRawanKejahatan: 0,
        apar: 0,
        kojing: 0,
        titikSumberAir: aggEkbang.hidranUmumUnit || 0,
      },
    },
    sda: {
      luasWilayah: aggEkbang.totalLuasWilayah,
      luasPermukiman: aggEkbang.totalLuasPermukiman,
      luasKuburan: aggEkbang.totalLuasKuburan,
      luasPertanian: aggEkbang.totalLuasPertanian,
      luasTaman: aggEkbang.totalLuasTaman,
      luasPerkantoran: aggEkbang.totalLuasPerkantoran,
      luasPrasaranaLain: aggEkbang.totalLuasPrasaranaLain,
      titikParkir: aggEkbang.totalTitikParkir,
      jumlahSungai: aggEkbang.totalSungai,
      orbitasPerRt,
      airMinum: [
        {
          label: 'Sumur Gali',
          unit: aggEkbang.sumurGaliUnit,
          penggunaKk: aggEkbang.sumurGaliKk,
          kondisiBaik: aggEkbang.sumurGaliKondisiBaik,
          kondisiKurangBaik: aggEkbang.sumurGaliKondisiKurangBaik,
        },
        {
          label: 'Sumur Pompa',
          unit: aggEkbang.sumurPompaUnit,
          penggunaKk: aggEkbang.sumurPompaKk,
          kondisiBaik: aggEkbang.sumurPompaKondisiBaik,
          kondisiKurangBaik: aggEkbang.sumurPompaKondisiKurangBaik,
        },
        {
          label: 'Hidran Umum',
          unit: aggEkbang.hidranUmumUnit,
          penggunaKk: aggEkbang.hidranUmumKk,
          kondisiBaik: aggEkbang.hidranUmumKondisiBaik,
          kondisiKurangBaik: aggEkbang.hidranUmumKondisiKurangBaik,
        },
        {
          label: 'PDAM',
          unit: aggEkbang.pdamUnit,
          penggunaKk: aggEkbang.pdamKk,
          kondisiBaik: aggEkbang.pdamKondisiBaik,
          kondisiKurangBaik: aggEkbang.pdamKondisiKurangBaik,
        },
      ],
      udara: udaraStatus,
    },
    sdm: {
      sumberDataPenduduk: scopedPenduduk.length > 0 ? 'sheets' : 'kosong',
      totalPendudukTerdata: scopedPenduduk.length,
      totalLk,
      totalPr,
      umurList,
      pendidikanList,
      totalPendidikan,
      cacatFisik,
      totalCacatFisik,
      cacatMental,
      totalCacatMental,
      tenagaKerja: {
        usia15_60,
        ibuRumahTangga: pekerjaanCounts[16],
        masihSekolah,
      },
      mataPencaharian,
      totalMataPencaharian,
      agama,
      totalAgama,
      kesehatanPrioritas: {
        balitaDitimbang: kes.balitaDitimbang || 0,
        balitaGiziBaik: kes.balitaGiziBaik || 0,
        balitaGiziKurang: kes.balitaGiziKurang || 0,
        balitaStunting: kes.balitaStunting || 0,
        badutaTotal: kes.badutaTotal || 0,
        ibuHamilTotal: kes.ibuHamilTotal || 0,
        ibuHamilResti: kes.ibuHamilResti || 0,
        lansiaTotal: kes.lansiaTotal || 0,
        lansiaRistiPosbindu: kes.lansiaRistiPosbindu || 0,
        keluargaPkh: kes.keluargaPkh || 0,
        keluargaBpnt: kes.keluargaBpnt || 0,
        keluargaPbiJkn: kes.keluargaPbiJkn || 0,
      },
    },
    sarpras: {
      transportasiJalan: [
        {
          label: 'Jalan di Aspal',
          meter: sp.jalanAspalMeter || 0,
          kondisi: dominantKondisi((e) => e.sarpras.jalanAspalKondisi, 'Baik'),
        },
        {
          label: 'Jalan Konblok',
          meter: sp.jalanKonblokMeter || 0,
          kondisi: dominantKondisi((e) => e.sarpras.jalanKonblokKondisi, 'Baik'),
        },
        {
          label: 'Jalan Tanah',
          meter: sp.jalanTanahMeter || 0,
          kondisi: dominantKondisi((e) => e.sarpras.jalanTanahKondisi, 'Baik'),
        },
      ],
      transportasiJembatan: [
        {
          label: 'Jembatan Beton',
          unit: sp.jembatanBetonUnit || 0,
          kondisi: dominantKondisi((e) => e.sarpras.jembatanBetonKondisi, 'Baik'),
        },
        {
          label: 'Jembatan Besi',
          unit: sp.jembatanBesiUnit || 0,
          kondisi: dominantKondisi((e) => e.sarpras.jembatanBesiKondisi, 'Baik'),
        },
        {
          label: 'Jembatan Kayu',
          unit: sp.jembatanKayuUnit || 0,
          kondisi: dominantKondisi((e) => e.sarpras.jembatanKayuKondisi, 'Baik'),
        },
      ],
      transportasiDarat: [
        { label: 'Dilalui Angkot', status: anyAda((e) => e.sarpras.dilaluiAngkot) },
        { label: 'Dilalui Bus', status: anyAda((e) => e.sarpras.dilaluiBus) },
        { label: 'Dilalui Becak', status: anyAda((e) => e.sarpras.dilaluiBecak) },
        { label: 'Dilalui Ojeg', status: anyAda((e) => e.sarpras.dilaluiOjeg) },
        { label: 'Dilalui Kereta Api', status: anyAda((e) => e.sarpras.dilaluiKeretaApi) },
      ],
      transportasiUdara: [
        { label: 'Lapangan Terbang Perintis', status: anyAda((e) => e.sarpras.lapanganTerbangPerintis) },
        { label: 'Lapangan Terbang', status: anyAda((e) => e.sarpras.lapanganTerbang) },
        { label: 'Helipad', status: anyAda((e) => e.sarpras.helipad) },
      ],
      komunikasi: [
        { label: 'Telepon Umum', nilai: sp.teleponUmum || 0, satuan: 'unit' },
        { label: 'Wartel', nilai: sp.wartel || 0, satuan: 'unit' },
        { label: 'Warnet', nilai: sp.warnet || 0, satuan: 'unit' },
        { label: 'Jumlah Pelanggan Telepon', nilai: sp.pelangganTelepon || 0, satuan: 'Pelanggan' },
        { label: 'TV Umum', nilai: sp.tvUmum || 0, satuan: 'unit' },
        { label: 'Jumlah TV', nilai: sp.jumlahTv || 0, satuan: 'unit' },
        { label: 'Jumlah Parabola', nilai: sp.jumlahParabola || 0, satuan: 'unit' },
      ],
      airBersih: {
        sumurPompaUnit: aggEkbang.sumurPompaUnit || 0,
        sumurGaliUnit: aggEkbang.sumurGaliUnit || 0,
        hidranUmumUnit: aggEkbang.hidranUmumUnit || 0,
        mckUnit: sp.mckUnit || 0,
        pamUnit: aggEkbang.pdamUnit || 0,
        sumurGaliKk: aggEkbang.sumurGaliKk || 0,
        hidranUmumKk: aggEkbang.hidranUmumKk || 0,
        sumurPompaKk: aggEkbang.sumurPompaKk || 0,
        perpipaanKk: 0,
        pamKk: aggEkbang.pdamKk || 0,
        mckKk: sp.mckPenggunaKk || 0,
        kondisiSumurPompaBaik: aggEkbang.sumurPompaKondisiBaik || 0,
        kondisiHidranUmumBaik: aggEkbang.hidranUmumKondisiBaik || 0,
        kondisiMckBaik: sp.mckKondisiBaik || 0,
      },
      drainase: {
        unit: sp.saluranDrainaseUnit || 0,
        kondisi: dominantKondisi((e) => e.sarpras.saluranDrainaseKondisi, 'Baik'),
      },
      pemerintahan: {
        kantorRwUnit: sp.kantorRwUnit || 0,
        kepemilikan: dominantKondisi((e) => e.sarpras.kantorRwKepemilikan, 'Swadaya Masyarakat'),
      },
      peribadatan: [
        { label: 'Jumlah Masjid', jumlah: sb.masjid || 0 },
        { label: 'Jumlah Langgar/Surau/Mushola', jumlah: sb.langgarMushola || 0 },
        { label: 'Jumlah Gereja Kristen', jumlah: sb.gerejaKristen || 0 },
        { label: 'Jumlah Gereja Khatolik', jumlah: sb.gerejaKatolik || 0 },
        { label: 'Jumlah Wihara', jumlah: sb.wihara || 0 },
        { label: 'Jumlah Pura', jumlah: sb.pura || 0 },
      ],
      olahraga: [
        { label: 'Lapangan Sepak Bola', jumlah: sb.lapanganSepakBola || 0 },
        { label: 'Lapangan Bulu Tangkis', jumlah: sb.lapanganBuluTangkis || 0 },
        { label: 'Lapangan Voli', jumlah: sb.lapanganVoli || 0 },
        { label: 'Lapangan Golf', jumlah: 0 },
        { label: 'Pacuan Kuda', jumlah: 0 },
        { label: 'Lapangan Basket', jumlah: sb.lapanganBasket || 0 },
        { label: 'Lapangan Tenis Lapangan', jumlah: 0 },
        { label: 'Lapangan Tenis Meja', jumlah: sb.lapanganTenisMeja || 0 },
        { label: 'Lapangan Futsal', jumlah: sb.lapanganFutsal || 0 },
      ],
      kesehatan: [
        { label: 'Rumah Sakit Umum', jumlah: kes.rumahSakitUmum || 0 },
        { label: 'Puskesmas', jumlah: kes.puskesmas || 0 },
        { label: 'Puskesmas Pembantu', jumlah: kes.puskesmasPembantu || 0 },
        { label: 'Poliklinik/Balai Pengobatan', jumlah: kes.poliklinikKlinik || 0 },
        { label: 'Apotik', jumlah: kes.apotik || 0 },
        { label: 'Posyandu', jumlah: kes.posyandu || 0 },
        { label: 'Toko Obat', jumlah: kes.tokoObat || 0 },
        { label: 'Tempat Dokter Praktek / Bidan', jumlah: kes.praktekDokterBidan || 0 },
        { label: 'Akupuntur', jumlah: 0 },
        { label: 'Sinshe', jumlah: 0 },
      ],
      pendidikanSarpras: [
        { label: 'Perguruan Tinggi', jumlah: k.perguruanTinggi.unit || 0 },
        { label: 'SLTA/Sederajat', jumlah: k.sltaSederajat.unit || 0 },
        { label: 'SLTP/Sederajat', jumlah: k.sltpSederajat.unit || 0 },
        { label: 'SD/Sederajat', jumlah: k.sdSederajat.unit || 0 },
        { label: 'TK / PAUD / RA', jumlah: (k.paudRa.unit || 0) + (k.tkq.unit || 0) },
        { label: 'Lembaga Pendidikan Keagamaan', jumlah: k.pendidikanKeagamaan.unit || 0 },
        { label: 'Perpustakaan', jumlah: 0 },
        { label: 'Laboratorium', jumlah: 0 },
      ],
      penerangan: {
        lampuGang: anyAda((e) => e.sarpras.lampuPeneranganGang),
        kondisi: dominantKondisi((e) => e.sarpras.lampuKondisi, 'Baik'),
      },
      pariwisata: [
        { no: 1, label: 'Hotel Bintang 5', jumlah: sp.hotelBintang5 || 0 },
        { no: 2, label: 'Hotel Bintang 4', jumlah: sp.hotelBintang4 || 0 },
        { no: 3, label: 'Hotel Bintang 3', jumlah: sp.hotelBintang3 || 0 },
        { no: 4, label: 'Hotel Bintang 2', jumlah: sp.hotelBintang2 || 0 },
        { no: 5, label: 'Hotel Bintang 1', jumlah: sp.hotelBintang1 || 0 },
        { no: 6, label: 'Hotel Melati', jumlah: sp.hotelMelati || 0 },
        { no: 7, label: 'Diskotik', jumlah: sp.diskotik || 0 },
        { no: 8, label: 'Bilyar', jumlah: sp.bilyar || 0 },
        { no: 9, label: 'Karaoke', jumlah: sp.karaoke || 0 },
        { no: 10, label: 'Museum', jumlah: sp.museum || 0 },
        { no: 11, label: 'Restoran', jumlah: sp.restoran || 0 },
      ],
      tpsUmum: tpsUmumText,
    },
  };
}
